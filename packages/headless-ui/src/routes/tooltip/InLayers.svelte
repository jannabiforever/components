<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Popover from '#lib/popover/index.js';
	import * as Tooltip from '#lib/tooltip/index.js';

	let { delays }: { delays: Tooltip.OpenDelayOptions } = $props();
	const dialog = Dialog.use();
	const popover = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
	// svelte-ignore state_referenced_locally
	const onDialog = Tooltip.use(delays);
	// svelte-ignore state_referenced_locally
	const onPopover = Tooltip.use(delays);
	// svelte-ignore state_referenced_locally
	const inside = Tooltip.use(delays);
</script>

<p>
	<button onclick={() => dialog.open()} {@attach onDialog.trigger}>Dialog</button>
	<button onclick={() => setTimeout(() => dialog.open(), 300)}>Dialog soon</button>
</p>
<Tooltip.Content of={onDialog}>Opens a dialog</Tooltip.Content>

<Dialog.Content of={dialog} aria-label="Dialog">
	{#snippet children()}
		<!-- Gets the first focus, which Safari shows even after a click, so it has no tooltip. -->
		<Dialog.Close>Close</Dialog.Close>
		<button {@attach popover.trigger} {@attach onPopover.trigger}>Popover</button>
		<Tooltip.Content of={onPopover}>Opens a popover</Tooltip.Content>
		<Popover.Content of={popover} aria-label="Popover">
			<button {@attach inside.trigger}>Inside</button>
			<Tooltip.Content of={inside} side="bottom">Inside the popover</Tooltip.Content>
		</Popover.Content>
	{/snippet}
</Dialog.Content>
