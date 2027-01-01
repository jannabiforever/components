<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { EscapeRules } from '../layer-model.js';
	import { provideLayerStack } from '../layers/stack.svelte.js';
	import { OpenDialog } from './dialog.svelte.js';
	import { afterExit } from './exit.js';

	let {
		escape,
		children
	}: {
		/** What Escape does for each pair of layers. There is no default, so the choice is visible. */
		escape: EscapeRules;
		children: Snippet;
	} = $props();
	const stack = provideLayerStack(() => escape);
	const dialogs = $derived(stack.layers.filter((layer) => layer instanceof OpenDialog));
</script>

<svelte:window
	onkeydown={(event) => stack.onkeydown(event)}
	onpointerdowncapture={(event) => stack.onpointerdown(event)}
	onpointerupcapture={(event) => stack.onpointerup(event)}
/>

{@render children()}
{#each dialogs as dialog (dialog)}
	<!-- The browser can close it too, such as from a form with method="dialog". -->
	<dialog
		aria-labelledby={dialog.handle.labelledby}
		aria-describedby={dialog.handle.describedby}
		{...dialog.handle.attributes()}
		bind:this={dialog.shell}
		oncancel={(event) => stack.oncancel(event)}
		onclose={() => stack.close(dialog, { cause: 'browser:closed' })}
		out:afterExit
	></dialog>
{/each}
