<script lang="ts" generics="Data, Result">
	import type { Snippet } from 'svelte';
	import { provideOwner } from '../layers/stack.svelte.js';
	import {
		setContentDialog,
		type DialogAttributes,
		type DialogHandle,
		type OpenDialog
	} from './dialog.svelte.js';
	import { afterExit } from './exit.js';

	let {
		of,
		children,
		...attributes
	}: DialogAttributes & {
		of: DialogHandle<Data, Result>;
		children: Snippet<[data: Data, close: (result: Result) => void]>;
	} = $props();
	// A derived, so that another dialog opening or closing does not show this one again.
	const current = $derived(of.current);

	provideOwner(() => of.current);
	$effect(() => of.mount(() => attributes));
	// svelte-ignore state_referenced_locally
	setContentDialog(of);

	/** Rendered here, so context comes from here. Only the DOM node moves into the provider. */
	function moveIntoShell(dialog: OpenDialog<Data, Result>) {
		return (node: HTMLElement) => {
			const { shell } = dialog;
			if (!shell) return;
			shell.append(node);
			shell.showModal();
		};
	}
</script>

{#key current}
	{#if current}
		<div style="display: contents" {@attach moveIntoShell(current)} out:afterExit|global>
			{@render children(current.data, of.settle)}
		</div>
	{/if}
{/key}
