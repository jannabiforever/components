<!-- Buttons that open a dialog or a popover, with the same buttons inside it, and so on. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Popover from '#lib/popover/index.js';
	import Level from './Level.svelte';

	let { depth }: { depth: number } = $props();
	const dialog = Dialog.use();
	const popover = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
</script>

<button onclick={() => dialog.open()}>open dialog {depth}</button>
<button {@attach popover.trigger}>open popover {depth}</button>

<Dialog.Content of={dialog}>
	{#snippet children()}
		<h2>dialog</h2>
		<Level depth={depth + 1} />
	{/snippet}
</Dialog.Content>
<Popover.Content of={popover}>
	{#snippet children()}
		<h2>popover</h2>
		<Level depth={depth + 1} />
	{/snippet}
</Popover.Content>
