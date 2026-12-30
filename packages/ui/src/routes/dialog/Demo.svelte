<script lang="ts">
	import {
		DialogClose,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogTitle,
		useDialog
	} from '#lib/dialog/index.js';

	const rename = useDialog<{ name: string }, string>();
	const discard = useDialog<void, boolean>();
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

<DialogContent of={rename} closeLabel="Close">
	{#snippet children(file, close)}
		<DialogTitle>Rename {file.name}</DialogTitle>
		<DialogDescription>Everyone who can open the file sees the new name.</DialogDescription>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				close(draft);
			}}
		>
			<p><label>Name <input bind:value={draft} required /></label></p>
			<DialogFooter>
				<button type="button" onclick={askDiscard}>Discard</button>
				<button>Save</button>
			</DialogFooter>
		</form>
	{/snippet}
</DialogContent>

<DialogContent of={discard} class="narrow">
	{#snippet children(_, close)}
		<DialogTitle>Discard changes?</DialogTitle>
		<DialogFooter>
			<DialogClose>Keep editing</DialogClose>
			<button onclick={() => close(true)}>Discard changes</button>
		</DialogFooter>
	{/snippet}
</DialogContent>

<style>
	:global(.narrow) {
		max-width: 20rem;
	}
</style>
