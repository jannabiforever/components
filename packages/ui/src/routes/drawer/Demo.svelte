<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { DialogContent } from '#lib/dialog/index.js';
	import {
		DrawerBody,
		DrawerClose,
		DrawerContent,
		DrawerDescription,
		DrawerFooter,
		DrawerHeader,
		DrawerTitle,
		type Side,
		useDrawer
	} from '#lib/drawer/index.js';

	const sides = ['bottom', 'top', 'left', 'right'] as const;
	let side = $state<Side>('bottom');
	let goal = $state(350);
	let saved = $state('');

	const move = useDrawer<void, number>();
	const list = useDrawer();
	const more = useDrawer();
	const profile = useDrawer<{ name: string }>();
	const wide = new MediaQuery('min-width: 48rem');

	async function change(from: Side) {
		side = from;
		const result = await move.open();
		if (result !== undefined) saved = `Goal: ${result}`;
	}
</script>

<p>
	{#each sides as from (from)}<button onclick={() => change(from)}>{from}</button> {/each}
</p>
<p><button onclick={() => list.open()}>Snap points</button></p>
<p>
	<button onclick={() => profile.open({ name: 'Jungin' })}>Dialog or drawer</button>
	The same handle, shown as a dialog on a wide screen and as a drawer on a narrow one.
</p>
<output>{saved}</output>

<DrawerContent of={move} {side} handleLabel="Close">
	{#snippet children(_, close)}
		<DrawerHeader>
			<DrawerTitle>Move goal</DrawerTitle>
			<DrawerDescription>Set your daily activity goal.</DrawerDescription>
		</DrawerHeader>
		<DrawerBody>
			<p>
				<button onclick={() => (goal -= 10)}>Less</button>
				{goal}
				<button onclick={() => (goal += 10)}>More</button>
			</p>
		</DrawerBody>
		<DrawerFooter>
			<button onclick={() => close(goal)}>Submit</button>
			<button onclick={() => more.open()}>Another drawer</button>
			<DrawerClose>Cancel</DrawerClose>
		</DrawerFooter>
	{/snippet}
</DrawerContent>

<DrawerContent of={more} handleLabel="Close">
	{#snippet children()}
		<DrawerHeader>
			<DrawerTitle>On top</DrawerTitle>
			<DrawerDescription>The one below makes room.</DrawerDescription>
		</DrawerHeader>
	{/snippet}
</DrawerContent>

<DrawerContent of={list} snapPoints={['40%', 'full']} handleLabel="Resize">
	{#snippet children()}
		<DrawerHeader><DrawerTitle>Places</DrawerTitle></DrawerHeader>
		<DrawerBody>
			{#each { length: 40 } as _, i (i)}<p>Place {i + 1}</p>{/each}
		</DrawerBody>
	{/snippet}
</DrawerContent>

{#snippet profileText({ name }: { name: string })}
	<DrawerTitle>{name}</DrawerTitle>
	<DrawerDescription>Edit your profile here.</DrawerDescription>
{/snippet}
{#if wide.current}
	<DialogContent of={profile} closeLabel="Close" children={profileText} />
{:else}
	<DrawerContent of={profile} handleLabel="Close">
		{#snippet children(data)}<DrawerHeader>{@render profileText(data)}</DrawerHeader>{/snippet}
	</DrawerContent>
{/if}
