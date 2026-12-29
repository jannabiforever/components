<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import SaveButton from './SaveButton.svelte';

	const modes: ComponentProps<typeof SaveButton>['mode'][] = [
		'save',
		'offline',
		'instant',
		'bug',
		'throw',
		'uninterruptible',
		'slow cleanup'
	];
	let mode = $state(modes[0]!);
	let shown = $state(true);
	let lines: string[] = $state([]);
</script>

<h1>effectPress</h1>
<p>Press Save, then press it again, cancel it or hide it while it is saving.</p>

{#if shown}
	<SaveButton {mode} log={(line) => lines.push(line)} />
{/if}

<p>
	<label>
		Request
		<select bind:value={mode}>
			{#each modes as name (name)}<option>{name}</option>{/each}
		</select>
	</label>
	<label><input type="checkbox" bind:checked={shown} /> Show button</label>
</p>

<h2>Log</h2>
<ol>
	{#each lines as line, i (i)}<li>{line}</li>{/each}
</ol>
