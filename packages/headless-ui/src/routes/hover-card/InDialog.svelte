<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as HoverCard from '#lib/hover-card/index.js';

	let { delays }: { delays: HoverCard.HoverCardOptions } = $props();
	const dialog = Dialog.use();
	// svelte-ignore state_referenced_locally
	const card = HoverCard.use(delays);
</script>

<p><button onclick={() => dialog.open()}>Dialog</button></p>
<Dialog.Content of={dialog} aria-label="Dialog">
	{#snippet children()}
		<Dialog.Close>Close</Dialog.Close>
		<a href="#alan" {@attach card.trigger}>Alan</a>
		<HoverCard.Content of={card} aria-label="About Alan">
			<a href="#machine">Machine</a>
		</HoverCard.Content>
	{/snippet}
</Dialog.Content>
