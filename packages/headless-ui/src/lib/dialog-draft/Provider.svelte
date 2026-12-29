<script lang="ts">
	import type { Snippet } from 'svelte';
	import { provideDialogs } from './dialog.svelte.js';
	let { children }: { children: Snippet } = $props();
	const provider = provideDialogs();
	const current = $derived(provider.current);
	const open = $derived(current !== undefined);
	const shell = (element: HTMLDialogElement) => {
		if (open) element.showModal();
		else element.close();
	};
</script>

{@render children()}
<dialog {@attach shell} oncancel={() => provider.dismiss()}>
	{#if current}
		{@render current.handle.body?.(current.data, current.settle)}
	{/if}
</dialog>
