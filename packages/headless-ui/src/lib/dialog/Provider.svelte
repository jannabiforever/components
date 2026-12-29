<script lang="ts">
	import type { Snippet } from 'svelte';
	import { DialogProvider, setDialogProvider } from './dialog.svelte.js';

	let { children }: { children: Snippet } = $props();
	const provider = setDialogProvider(new DialogProvider());
</script>

{@render children()}
<dialog
	bind:this={provider.shell}
	onclose={(event) => {
		// Replacing the content closes and reopens the element, so check that it stayed closed.
		if (!event.currentTarget.open) provider.dismiss();
	}}
></dialog>
