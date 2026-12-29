<script lang="ts" generics="Data, Result">
	import type { Snippet } from 'svelte';
	import { getDialogProvider, type DialogHandle } from './dialog.svelte.js';

	let {
		of,
		children
	}: {
		of: DialogHandle<Data, Result>;
		children: Snippet<[data: Data, close: (result: Result) => void]>;
	} = $props();
	const provider = getDialogProvider();

	$effect(() => of.mount());

	/** Rendered here, so context comes from here. Only the DOM node moves into the provider. */
	function moveIntoShell(node: HTMLElement) {
		const { shell } = provider;
		if (!shell) return;
		shell.close();
		shell.append(node);
		shell.showModal();
		return () => shell.close();
	}
</script>

{#if of.current}
	<div style="display: contents" {@attach moveIntoShell}>
		{@render children(of.current.data, of.current.settle)}
	</div>
{/if}
