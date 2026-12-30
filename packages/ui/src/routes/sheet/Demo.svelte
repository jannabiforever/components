<script lang="ts">
	import * as Sheet from '#lib/sheet/index.js';

	const sides = ['top', 'right', 'bottom', 'left'] as const;
	let side = $state<Sheet.Side>('right');
	let name = $state('Jungin');
	let draft = $state('');

	const profile = Sheet.use<{ name: string }, string>();
	const terms = Sheet.use();

	async function edit(from: Sheet.Side) {
		side = from;
		draft = name;
		name = (await profile.open({ name })) ?? name;
	}
</script>

<p>Name: <output>{name}</output></p>
<p>
	{#each sides as from (from)}<button onclick={() => edit(from)}>{from}</button> {/each}
</p>
<p><button onclick={() => terms.open()}>Long content</button></p>

<Sheet.Content of={profile} {side} closeLabel="Close">
	{#snippet children(person, close)}
		<Sheet.Header>
			<Sheet.Title>Edit profile of {person.name}</Sheet.Title>
			<Sheet.Description>Make changes here. Click save when you're done.</Sheet.Description>
		</Sheet.Header>
		<Sheet.Body>
			<label>Name <input bind:value={draft} /></label>
		</Sheet.Body>
		<Sheet.Footer>
			<button onclick={() => close(draft)}>Save changes</button>
			<Sheet.Close>Cancel</Sheet.Close>
		</Sheet.Footer>
	{/snippet}
</Sheet.Content>

<Sheet.Content of={terms} outside="stay" class="wide">
	{#snippet children()}
		<Sheet.Header>
			<Sheet.Title>Terms</Sheet.Title>
			<Sheet.Description>A click outside does not close this one.</Sheet.Description>
		</Sheet.Header>
		<Sheet.Body tabindex={0}>
			{#each { length: 40 } as _, i (i)}<p>Paragraph {i + 1}</p>{/each}
		</Sheet.Body>
		<Sheet.Footer><Sheet.Close>Done</Sheet.Close></Sheet.Footer>
	{/snippet}
</Sheet.Content>

<style>
	:global(.wide) {
		max-width: 32rem;
	}
</style>
