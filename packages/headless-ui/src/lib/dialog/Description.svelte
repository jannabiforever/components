<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getContentDialog } from './dialog.svelte.js';

	const uid = $props.id();
	let { id = uid, children, ...attributes }: HTMLAttributes<HTMLParagraphElement> = $props();
	const dialog = getContentDialog();

	$effect.pre(() => {
		dialog.describedby = id ?? uid;
	});
	onDestroy(() => {
		// Opened again while it was leaving, the new one has set its own by now.
		if (dialog.describedby === (id ?? uid)) dialog.describedby = undefined;
	});
</script>

<p {...attributes} id={id ?? uid}>{@render children?.()}</p>
