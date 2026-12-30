<script lang="ts">
	import * as Tooltip from '#lib/tooltip/index.js';

	let { delays }: { delays: Tooltip.OpenDelayOptions } = $props();
	// svelte-ignore state_referenced_locally
	const [save, copy, off, native, aria, plain] = Array.from({ length: 6 }, () =>
		Tooltip.use(delays)
	) as [
		Tooltip.TooltipHandle,
		Tooltip.TooltipHandle,
		Tooltip.TooltipHandle,
		Tooltip.TooltipHandle,
		Tooltip.TooltipHandle,
		Tooltip.TooltipHandle
	];
	let on = $state(true);
	let dialog: HTMLDialogElement;
</script>

<p id="other">Another description.</p>
<p class="row">
	<button aria-describedby="other" {@attach save.trigger}>Save</button>
	<button {@attach copy.trigger}>Copy</button>
	<button {@attach on && off.trigger}>Switched</button>
	<button disabled {@attach native.trigger}>Native</button>
	<button aria-disabled="true" {@attach aria.trigger}>Aria</button>
	<button onclick={() => dialog.showModal()}>Plain dialog</button>
	<label><input type="checkbox" bind:checked={on} /> On</label>
</p>
<Tooltip.Content of={save} gap={8}>Save the file</Tooltip.Content>
<Tooltip.Content of={copy} side="right">Copy the file</Tooltip.Content>
<Tooltip.Content of={off}>Can be off</Tooltip.Content>
<Tooltip.Content of={native}>Nothing to undo</Tooltip.Content>
<Tooltip.Content of={aria}>Nothing to redo</Tooltip.Content>

<!-- Without our Dialog, to show that a tooltip does not need it. -->
<dialog bind:this={dialog} aria-label="Plain">
	<button {@attach plain.trigger}>In plain</button>
	<Tooltip.Content of={plain}>Inside the plain dialog</Tooltip.Content>
</dialog>

<style>
	.row {
		display: flex;
		gap: 0.5rem;
		padding: 3rem 6rem;
	}
</style>
