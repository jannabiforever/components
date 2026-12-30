<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';

	const dialog = Dialog.use<void, boolean>();
	let wide = $state(false);
	let described = $state(true);
	let result = $state('');
</script>

<button onclick={async () => (result = String(await dialog.open()))}>open</button>
<output>{result}</output>

<Dialog.Content
	of={dialog}
	class={['card', { wide }]}
	style="padding: 7px"
	data-testid="shell"
	{@attach (shell) => {
		shell.dataset.attached = shell.tagName;
	}}
>
	<Dialog.Title level={3} class="title">Delete file</Dialog.Title>
	{#if described}<Dialog.Description>This cannot be undone.</Dialog.Description>{/if}
	<button onclick={() => (wide = !wide)}>toggle width</button>
	<button onclick={() => (described = !described)}>toggle description</button>
	<Dialog.Close onclick={(event) => event.preventDefault()}>stay</Dialog.Close>
	<Dialog.Close>cancel</Dialog.Close>
</Dialog.Content>

<style>
	:global(dialog.card) {
		width: 200px;
	}
	:global(dialog.card::backdrop) {
		background: rgb(1 2 3 / 0.5);
	}
	:global(dialog.card.wide) {
		width: 400px;
	}
</style>
