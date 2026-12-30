<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { provideOwner } from '../layers/stack.svelte.js';
	import type { PopoverHandle } from './popover.svelte.js';

	let {
		of,
		children,
		...rest
	}: Omit<HTMLAttributes<HTMLDivElement>, 'popover' | 'tabindex' | 'children'> & {
		of: PopoverHandle;
		children: Snippet<[close: () => void]>;
	} = $props();
	const uid = $props.id();
	const current = $derived(of.current);
	provideOwner(() => of.current);

	// Runs once the children are in the document, so that `autofocus` inside works.
	$effect(() => current?.show());
</script>

<!--
	"manual", because the browser closes the "auto" kind by its own rules, such as when a dialog
	opens. The element is always there, so that `aria-controls` has something to point at.
-->
<div
	id={uid}
	{...rest}
	popover="manual"
	tabindex={-1}
	ontoggle={(event) => {
		rest.ontoggle?.(event);
		// Something other than us closed it, such as the app calling `hidePopover()`.
		if (event.target === event.currentTarget && !event.currentTarget.matches(':popover-open')) {
			of.close();
		}
	}}
	{@attach of.mount}
>
	{#if current}
		{@render children(of.close)}
	{/if}
</div>
