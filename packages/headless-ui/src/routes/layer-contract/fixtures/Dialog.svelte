<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as Dialog from '#lib/dialog/index.js';

	let { children: inside }: { children: Snippet } = $props();
	const dialog = Dialog.use();

	export const open = (settled: () => void) => void dialog.open().then(settled);
	export const close = () => dialog.settle();
</script>

<Dialog.Content of={dialog}>
	{#snippet children()}{@render inside()}{/snippet}
</Dialog.Content>
