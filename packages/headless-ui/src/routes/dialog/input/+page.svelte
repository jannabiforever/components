<!-- For `tests/dialog-input.spec.ts`: input that is easy to mistake for a wish to close. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Popover from '#lib/popover/index.js';

	const dialog = Dialog.use();
	const popover = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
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
		<button {@attach popover.trigger}>open popover</button>
		<Popover.Content of={popover}>
			{#snippet children()}<h2>popover</h2>{/snippet}
		</Popover.Content>
	{/snippet}
</Dialog.Content>
