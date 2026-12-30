<script lang="ts">
	import { press, type PressOptions } from '#lib';

	let disabled = $state(false);
	let shown = $state(true);
	let twice = $state(false);
	let covered = $state(true);
	let clicks = $state(0);
	let under = $state(0);
	let log: string[] = $state([]);
	let changes: boolean[] = $state([]);

	const options = (): PressOptions<HTMLElement> => ({
		disabled,
		onpresschange: (pressed) => changes.push(pressed),
		onpressstart: ({ type, input }) => log.push(`${type} ${input}`),
		onpress: twice
			? ({ type, input }) => log.push(`${type} ${input}`, 'press again')
			: ({ type, input }) => log.push(`${type} ${input}`),
		onpressend: ({ type, input, completed }) =>
			log.push(`${type} ${input} ${completed ? 'completed' : 'abandoned'}`)
	});
</script>

<h1>Press</h1>
<p>Press with a mouse, touch, Enter or Space. Move off before releasing to abandon it.</p>

{#if shown}
	<button {@attach press(options)} onclick={() => clicks++}>Button</button>
{/if}
<div role="button" tabindex="0" {@attach press(options)}>Custom button</div>
<a href="#link" {@attach press(options)}>Link</a>

<p>
	<label><input type="checkbox" bind:checked={disabled} /> Disabled</label>
	<label><input type="checkbox" bind:checked={shown} /> Show button</label>
	<label><input type="checkbox" bind:checked={twice} /> Count twice</label>
</p>

<h2>Close something on top</h2>
<div class="stack">
	<button onclick={() => under++}>Under: <span data-testid="under">{under}</span></button>
	{#if covered}
		<button {@attach press(() => ({ onpress: () => (covered = false) }))}>Close</button>
	{/if}
</div>

<h2>Log</h2>
<p>Native clicks on the button: <output>{clicks}</output></p>
<p>Pressed look: <span data-testid="changes">{changes.join(' ')}</span></p>
<button onclick={() => ((log = []), (changes = []))}>Clear</button>
<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>

<style>
	[role='button'] {
		width: fit-content;
	}
	.stack {
		display: grid;
		width: fit-content;
	}
	.stack > * {
		grid-area: 1 / 1;
	}
	button,
	[role='button'],
	a {
		padding: 0.5rem 1rem;
		margin: 0.5rem;
	}
</style>
