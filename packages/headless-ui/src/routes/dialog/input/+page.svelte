<!-- For `tests/dialog-input.spec.ts`: input that is easy to mistake for a wish to close. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import StandInPopover from '../../layers/StandInPopover.svelte';

	const dialog = Dialog.use();
	let popover: StandInPopover;
</script>

<button onclick={() => dialog.open()}>open</button>

<Dialog.Content of={dialog}>
	{#snippet children()}
		<h2>dialog</h2>
		<p>Some text to select</p>
		<input aria-label="name" />
		<input
			aria-label="handles Escape"
			onkeydown={(event) => event.key === 'Escape' && event.preventDefault()}
		/>
		<input type="file" aria-label="file" />
		<button onclick={() => popover.open()}>open popover</button>
		<StandInPopover bind:this={popover}><h2>popover</h2></StandInPopover>
	{/snippet}
</Dialog.Content>
