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
	onDestroy(() => (dialog.describedby = undefined));
</script>

<p {...attributes} id={id ?? uid}>{@render children?.()}</p>
