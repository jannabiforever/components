<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';

	const rename = Dialog.use<{ name: string }, string>();
	const discard = Dialog.use<void, boolean>();
	let name = $state('notes.txt');
	let draft = $state('');

	async function start() {
		draft = name;
		name = (await rename.open({ name })) ?? name;
	}
	async function askDiscard() {
		if (await discard.open()) rename.dismiss();
	}
</script>

<p>File: <output>{name}</output></p>
<button onclick={start}>Rename</button>

<Dialog.Content of={rename} closeLabel="Close">
	{#snippet children(file, close)}
		<Dialog.Title>Rename {file.name}</Dialog.Title>
		<Dialog.Description>Everyone who can open the file sees the new name.</Dialog.Description>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				close(draft);
			}}
		>
			<p><label>Name <input bind:value={draft} required /></label></p>
			<Dialog.Footer>
				<button type="button" onclick={askDiscard}>Discard</button>
				<button>Save</button>
			</Dialog.Footer>
		</form>
	{/snippet}
</Dialog.Content>

<Dialog.Content of={discard} class="narrow">
	{#snippet children(_, close)}
		<Dialog.Title>Discard changes?</Dialog.Title>
		<Dialog.Footer>
			<Dialog.Close>Keep editing</Dialog.Close>
			<button onclick={() => close(true)}>Discard changes</button>
		</Dialog.Footer>
	{/snippet}
</Dialog.Content>

<style>
	:global(.narrow) {
		max-width: 20rem;
	}
</style>
