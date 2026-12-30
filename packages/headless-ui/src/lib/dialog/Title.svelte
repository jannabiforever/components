<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getContentDialog } from './dialog.svelte.js';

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
	const dialog = getContentDialog();

	// Before the dialog shows, so that a screen reader already has the name when focus moves in.
	$effect.pre(() => {
		dialog.labelledby = id ?? uid;
	});
	onDestroy(() => {
		// Opened again while it was leaving, the new one has set its own by now.
		if (dialog.labelledby === (id ?? uid)) dialog.labelledby = undefined;
	});
</script>

<svelte:element this={`h${level}`} {...attributes} id={id ?? uid}>
	{@render children?.()}
</svelte:element>
