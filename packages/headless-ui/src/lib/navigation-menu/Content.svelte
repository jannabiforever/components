<script lang="ts">
	import { anchored } from '../anchored/anchored.js';
	import { getItem } from './navigation-menu.svelte.js';
	import type { NavigationMenuContentProps } from './types.js';

	let {
		children,
		side,
		align,
		gap,
		margin,
		...rest
	}: NavigationMenuContentProps = $props();
	const item = getItem();
	let panel: HTMLElement;

	$effect(() => {
		if (!item.isOpen) return;
		return anchored(() => ({ anchor: item.triggerElement, side, align, gap, margin }))(panel);
	});
</script>

<!-- "manual", because the browser would close the "auto" kind by its own rules. -->
<div {...rest} id={item.panelId} popover="manual" bind:this={panel} {@attach item.panel}>
	{@render children()}
</div>
