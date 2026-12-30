<script lang="ts">
	import { flushSync, type ComponentProps } from 'svelte';
	import type { WhilePending } from '#lib';
	import SaveButton from './SaveButton.svelte';

	const modes: ComponentProps<typeof SaveButton>['mode'][] = [
		'save',
		'offline',
		'instant',
		'bug',
		'throw',
		'uninterruptible',
		'slow cleanup',
		'cancels itself',
		'hides itself'
	];
	let mode = $state(modes[0]!);
	let whilePending: WhilePending = $state('ignore');
	let shown = $state(true);
	let lines: string[] = $state([]);

	/** Destroys the button right away, while its Effect is still in its synchronous part. */
	const hide = () => flushSync(() => (shown = false));
</script>

<h1>effectPress</h1>
<p>Press Save, then press it again, cancel it or hide it while it is saving.</p>

{#if shown}
	{#key whilePending}
		<SaveButton {mode} {whilePending} log={(line) => lines.push(line)} {hide} />
	{/key}
{/if}

<p>
	<label>
		Request
		<select bind:value={mode}>
			{#each modes as name (name)}<option>{name}</option>{/each}
		</select>
	</label>
	<label>
		While pending
		<select bind:value={whilePending}>
			<option>ignore</option>
			<option>restart</option>
		</select>
	</label>
	<label><input type="checkbox" bind:checked={shown} /> Show button</label>
</p>

<h2>Log</h2>
<ol>
	{#each lines as line, i (i)}<li>{line}</li>{/each}
</ol>
