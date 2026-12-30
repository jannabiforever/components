<script lang="ts">
	import { press } from '#lib';

	let log: string[] = $state([]);
	let popover: HTMLElement | undefined = $state();
	let field: HTMLElement | undefined = $state();

	let saving = $state(false);

	const record = (name: string) => () => ({
		onpressstart: () => log.push(`${name} start`),
		onpress: () => log.push(name)
	});
	const prevent = () => ({ onpress: ({ event }: { event: Event }) => event.preventDefault() });
</script>

<h1>Press with native behaviour</h1>

<button {@attach press(() => ({ onpress: () => popover?.showPopover() }))}>Open popover</button>
<div popover bind:this={popover}>Popover</div>

<button disabled {@attach press(record('disabled'))}>Disabled</button>
<fieldset disabled>
	<button {@attach press(record('fieldset'))}>In disabled fieldset</button>
</fieldset>

<button {@attach press(() => ({ onpress: () => field?.focus() }))}>Focus the field</button>
<input aria-label="Field" bind:this={field} {@attach press(record('field'))} />

<button command="show-modal" commandfor="dialog" {@attach press(record('dialog'))}>
	Open dialog
</button>
<dialog id="dialog"><button>In dialog</button></dialog>

<form
	onsubmit={(event) => {
		event.preventDefault();
		log.push('submit');
	}}
>
	<button {@attach press(prevent)}>Prevented submit</button>
</form>
<a href="#followed" {@attach press(prevent)}>Prevented link</a>
<input type="checkbox" aria-label="Prevented checkbox" {@attach press(prevent)} />

<div role="group" aria-label="Card" {@attach press(record('card'))}>
	Card <button onclick={(event) => event.stopPropagation()}>Inside</button>
</div>

<button {@attach press(record('plain'))}>Plain</button>
<button {@attach press(record('unstopped'))} ontouchend={(event) => event.preventDefault()}>
	Prevented touch
</button>

<form
	onsubmit={(event) => {
		event.preventDefault();
		log.push('submit');
	}}
>
	<button {@attach press(() => ({ disabled: saving, onpress: () => (saving = true) }))}>Save</button>
</form>

<button
	{@attach press(() => ({
		...record('throws')(),
		onpressstart: () => {
			throw new Error('from onpressstart');
		},
		onpressend: () => log.push('throws end')
	}))}
>
	Throws
</button>

<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>
