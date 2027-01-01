<script lang="ts">
	import type { Snippet } from 'svelte';
	import { anchored } from '../anchored/anchored.js';
	import { provideOwner } from '../layers/stack.svelte.js';
	import { setContentPopover, type PopoverAttributes, type PopoverHandle } from './popover.svelte.js';

	const uid = $props.id();
	let {
		of,
		children,
		side,
		align,
		gap,
		margin,
		id = uid,
		ontoggle,
		...attributes
	}: PopoverAttributes & {
		of: PopoverHandle;
		children: Snippet<[close: () => void]>;
	} = $props();
	let panel: HTMLElement;
	const current = $derived(of.current);

	// svelte-ignore state_referenced_locally
	setContentPopover(of);
	provideOwner(() => of.current);

	// Runs once the children are in the document, so that `autofocus` inside works.
	$effect(() => current?.show());
	$effect(() => {
		if (!current) return;
		return anchored(() => ({ anchor: of.anchorElement, side, align, gap, margin }))(panel);
	});
</script>

<!--
	"manual", because the browser closes the "auto" kind by its own rules, such as when a dialog
	opens. The element is always there, so that `aria-controls` has something to point at.
-->
<div
	role="dialog"
	aria-labelledby={of.labelledby}
	aria-describedby={of.describedby}
	{...attributes}
	id={id ?? uid}
	popover="manual"
	tabindex="-1"
	ontoggle={(event) => {
		ontoggle?.(event);
		// Something other than us closed it, such as the app calling `hidePopover()`.
		if (event.target === event.currentTarget && !event.currentTarget.matches(':popover-open')) {
			of.closeFor('browser:closed');
		}
	}}
	bind:this={panel}
	{@attach of.mount}
>
	{#if current}
		{@render children(of.close)}
	{/if}
</div>
