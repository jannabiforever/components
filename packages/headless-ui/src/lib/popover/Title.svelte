<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getContentPopover } from './popover.svelte.js';

	const uid = $props.id();
	let {
		level = 2,
		id = uid,
		children,
		...attributes
	}: HTMLAttributes<HTMLHeadingElement> & {
		/** Which heading it is, from `h1` to `h6`. */
		level?: 1 | 2 | 3 | 4 | 5 | 6;
	} = $props();
	const popover = getContentPopover();

	// Before the popover shows, so that a screen reader already has the name when focus moves in.
	$effect.pre(() => {
		popover.labelledby = id ?? uid;
	});
	onDestroy(() => (popover.labelledby = undefined));
</script>

<svelte:element this={`h${level}`} {...attributes} id={id ?? uid}>
	{@render children?.()}
</svelte:element>
