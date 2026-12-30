<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getContentPopover } from './popover.svelte.js';

	const uid = $props.id();
	let { id = uid, children, ...attributes }: HTMLAttributes<HTMLParagraphElement> = $props();
	const popover = getContentPopover();

	$effect.pre(() => {
		popover.describedby = id ?? uid;
	});
	onDestroy(() => (popover.describedby = undefined));
</script>

<p {...attributes} id={id ?? uid}>{@render children?.()}</p>
