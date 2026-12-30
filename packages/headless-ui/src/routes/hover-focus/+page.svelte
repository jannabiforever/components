<script lang="ts">
	import { focus, hover, press, type FocusOptions, type HoverOptions } from '#lib';

	let disabled = $state(false);
	let shown = $state(true);
	let twice = $state(false);
	let autofocused = $state(false);
	let log: string[] = $state([]);
	let dialog: HTMLDialogElement | undefined = $state();

	const hovers = (name = ''): HoverOptions<HTMLElement> => ({
		disabled,
		onhoverstart: twice
			? ({ type, input }) => log.push(`${name}${type} ${input}`, 'again')
			: ({ type, input }) => log.push(`${name}${type} ${input}`),
		onhoverend: ({ type, input }) => log.push(`${name}${type} ${input}`)
	});
	const focuses = (name = ''): FocusOptions<HTMLElement> => {
		const add = ({ type }: { type: string }) => log.push(name + type);
		return {
			onfocusstart: add,
			onfocusend: add,
			onfocusvisiblestart: add,
			onfocusvisibleend: add
		};
	};
	const both = () => ({
		onpressstart: ({ type }: { type: string }) => log.push(type),
		onpress: ({ type }: { type: string }) => log.push(type)
	});
</script>

<h1>Hover and focus</h1>
<p>Move a mouse or pen over these, click them, and use Tab.</p>

<div class="row">
	{#if shown}
		<button {@attach hover(() => hovers())} {@attach focus(() => focuses())}>Button</button>
	{/if}
	<button disabled {@attach hover(() => hovers('native '))}>Disabled button</button>
	<button {@attach hover(() => hovers())} {@attach focus(() => focuses())} {@attach press(both)}>
		All three
	</button>
	<input aria-label="Field" {@attach focus(() => focuses('field '))} />
	{#if autofocused}
		<!-- svelte-ignore a11y_autofocus -->
		<input aria-label="Autofocused" autofocus {@attach focus(() => focuses('auto '))} />
	{/if}
	<button {@attach focus(() => focuses('opener '))} onclick={() => dialog?.showModal()}>
		Open dialog
	</button>
</div>

<div role="group" aria-label="Card" {@attach hover(() => hovers('card '))}>
	<button {@attach focus(() => focuses('inner '))}>Inside</button>
</div>

<dialog bind:this={dialog}>
	<button {@attach focus(() => focuses('dialog '))}>In dialog</button>
</dialog>

<p>
	<label><input type="checkbox" bind:checked={disabled} /> Disabled</label>
	<label><input type="checkbox" bind:checked={shown} /> Show button</label>
	<label><input type="checkbox" bind:checked={twice} /> Log twice</label>
	<label><input type="checkbox" bind:checked={autofocused} /> Show autofocused</label>
</p>

<h2>Log</h2>
<button onclick={() => (log = [])}>Clear</button>
<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>

<style>
	button {
		padding: 0.5rem 1rem;
	}
	.row {
		display: flex;
		gap: 0.5rem;
	}
	[role='group'] {
		width: fit-content;
		padding: 1.5rem;
		margin-block: 0.5rem;
		border: 1px solid;
	}
</style>
