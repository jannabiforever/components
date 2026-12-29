<!-- Buttons that open a dialog or a popover, with the same buttons inside it, and so on. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import Level from './Level.svelte';
	import StandInPopover from './StandInPopover.svelte';

	let { depth }: { depth: number } = $props();
	const dialog = Dialog.use();
	let popover: StandInPopover;
</script>

<button onclick={() => dialog.open()}>open dialog {depth}</button>
<button onclick={() => popover.open()}>open popover {depth}</button>

<Dialog.Content of={dialog}>
	{#snippet children()}
		<h2>dialog</h2>
		<Level depth={depth + 1} />
	{/snippet}
</Dialog.Content>
<StandInPopover bind:this={popover}>
	<h2>popover</h2>
	<Level depth={depth + 1} />
</StandInPopover>
