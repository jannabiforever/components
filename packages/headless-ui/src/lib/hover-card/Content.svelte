<script lang="ts">
	import type { Snippet } from 'svelte';
	import { anchored } from '../anchored/anchored.js';
	import type { HoverCardAttributes, HoverCardHandle } from './hover-card.svelte.js';

	const uid = $props.id();
	let {
		of,
		children,
		side,
		align,
		gap,
		margin,
		id = uid,
		...attributes
	}: HoverCardAttributes & {
		of: HoverCardHandle;
		/** Rendered only while the card is open. */
		children: Snippet;
	} = $props();
	let panel: HTMLElement;

	// `pre`, because it has to run before the children are removed.
	$effect.pre(() => {
		if (of.isOpen) return of.returnFocus;
	});
	$effect(() => {
		if (!of.isOpen) return;
		const source = of.anchorElement;
		// The source puts it right after the trigger in Tab order, wherever it is in the document.
		panel.showPopover(source && { source });
		const offs = [
			anchored(() => ({ anchor: of.anchorElement, side, align, gap, margin }))(panel),
			of.watchSelection()
		];
		return () => {
			for (const off of offs) off();
			panel.hidePopover();
		};
	});
</script>

<!--
	In a dialog, put it inside that dialog. It is a `<div>`, so put it after a paragraph and not in it.
	A group, because an element without a role cannot have an `aria-label`.
-->
<div
	role="group"
	{...attributes}
	id={id ?? uid}
	popover="manual"
	bind:this={panel}
	{@attach of.mount}
>
	{#if of.isOpen}
		{@render children()}
	{/if}
</div>
