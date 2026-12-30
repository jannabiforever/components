<script lang="ts">
	import { Button } from '#lib/button/index.js';

	let log: string[] = $state([]);
	let disabled = $state(false);
</script>

<h1>Button</h1>

<Button
	{disabled}
	onpress={({ input }) => log.push(`press ${input}`)}
	onpresschange={(pressed) => log.push(pressed ? 'down' : 'up')}
	{@attach (element) => {
		element.dataset.attached = '';
	}}
>
	Save
</Button>
<Button disabled onpress={() => log.push('disabled')}>Disabled</Button>
<label><input type="checkbox" bind:checked={disabled} /> Disable Save</label>

<form
	onsubmit={(event) => {
		event.preventDefault();
		log.push('submit');
	}}
	onreset={() => log.push('reset')}
>
	<input aria-label="Name" />
	<Button onpress={() => log.push('plain')}>Plain</Button>
	<Button type="submit">Submit</Button>
	<Button type="submit" onpress={({ event }) => event.preventDefault()}>Prevented</Button>
	<Button type="reset">Reset</Button>
</form>

<Button popovertarget="popover">Toggle popover</Button>
<div id="popover" popover>Popover</div>

<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>
