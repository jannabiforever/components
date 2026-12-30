<!-- Only enough of a popover to test how layers mix. Not a component to use. -->
<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import { getLayerStack, type Layer } from '#lib/layers/stack.svelte.js';

	let { children }: { children: Snippet } = $props();
	const stack = getLayerStack();
	let current = $state.raw<Layer>();

	export function open() {
		const opener = document.activeElement;
		current = {
			kind: 'popover',
			hide: () => opener instanceof HTMLElement && opener.focus(),
			closed: () => (current = undefined)
		};
		stack.open(current);
	}
	onDestroy(() => current && stack.close(current));
</script>

{#if current}
	<!-- Not "auto": the browser closes those by itself when a dialog opens. -->
	<div popover="manual" {@attach (node) => node.showPopover()}>{@render children()}</div>
{/if}
