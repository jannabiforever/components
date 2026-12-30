<script lang="ts">
	import {
		SheetBody,
		SheetClose,
		SheetContent,
		SheetDescription,
		SheetFooter,
		SheetHeader,
		SheetTitle,
		type Side,
		useSheet
	} from '#lib/sheet/index.js';

	const sides = ['top', 'right', 'bottom', 'left'] as const;
	let side = $state<Side>('right');
	let name = $state('Jungin');
	let draft = $state('');

	const profile = useSheet<{ name: string }, string>();
	const terms = useSheet();

	async function edit(from: Side) {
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

<SheetContent of={profile} {side} closeLabel="Close">
	{#snippet children(person, close)}
		<SheetHeader>
			<SheetTitle>Edit profile of {person.name}</SheetTitle>
			<SheetDescription>Make changes here. Click save when you're done.</SheetDescription>
		</SheetHeader>
		<SheetBody>
			<label>Name <input bind:value={draft} /></label>
		</SheetBody>
		<SheetFooter>
			<button onclick={() => close(draft)}>Save changes</button>
			<SheetClose>Cancel</SheetClose>
		</SheetFooter>
	{/snippet}
</SheetContent>

<SheetContent of={terms} outsideClick="stay" class="wide">
	{#snippet children()}
		<SheetHeader>
			<SheetTitle>Terms</SheetTitle>
			<SheetDescription>A click outside does not close this one.</SheetDescription>
		</SheetHeader>
		<SheetBody tabindex={0}>
			{#each { length: 40 } as _, i (i)}<p>Paragraph {i + 1}</p>{/each}
		</SheetBody>
		<SheetFooter><SheetClose>Done</SheetClose></SheetFooter>
	{/snippet}
</SheetContent>

<style>
	:global(.wide) {
		max-width: 32rem;
	}
</style>
