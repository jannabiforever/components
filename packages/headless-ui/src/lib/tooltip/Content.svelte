<script lang="ts">
	import type { Snippet } from 'svelte';
	import { anchored } from '../anchored/anchored.js';
	import type { TooltipAttributes, TooltipHandle } from './tooltip.svelte.js';

	const uid = $props.id();
	let {
		of,
		children,
		side = 'top',
		align,
		gap,
		margin,
		id = uid,
		...attributes
	}: TooltipAttributes & {
		of: TooltipHandle;
		/** Text to read. Nothing in it can be used, because focus never goes in. */
		children: Snippet;
	} = $props();
	let panel: HTMLElement;

	$effect(() => {
		if (!of.isOpen) return;
		panel.showPopover();
		const stop = anchored(() => ({ anchor: of.anchorElement, side, align, gap, margin }))(panel);
		return () => {
			stop();
			panel.hidePopover();
		};
	});
</script>

<!--
	Put it beside the trigger: in a dialog, only what is inside the dialog can be hovered.
	The element is always there, so that `aria-describedby` has something to read.
-->
<div {...attributes} id={id ?? uid} role="tooltip" popover="manual" bind:this={panel} {@attach of.mount}>
	{@render children()}
</div>
