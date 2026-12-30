<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import * as Dialog from '#lib/dialog/index.js';
	import * as Drawer from '#lib/drawer/index.js';

	const sides = ['bottom', 'top', 'left', 'right'] as const;
	let side = $state<Drawer.Side>('bottom');
	let goal = $state(350);
	let saved = $state('');

	const move = Drawer.use<void, number>();
	const list = Drawer.use();
	const more = Drawer.use();
	const profile = Drawer.use<{ name: string }>();
	const wide = new MediaQuery('min-width: 48rem');

	async function change(from: Drawer.Side) {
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

<Drawer.Content of={move} {side} handleLabel="Close">
	{#snippet children(_, close)}
		<Drawer.Header>
			<Drawer.Title>Move goal</Drawer.Title>
			<Drawer.Description>Set your daily activity goal.</Drawer.Description>
		</Drawer.Header>
		<Drawer.Body>
			<p>
				<button onclick={() => (goal -= 10)}>Less</button>
				{goal}
				<button onclick={() => (goal += 10)}>More</button>
			</p>
		</Drawer.Body>
		<Drawer.Footer>
			<button onclick={() => close(goal)}>Submit</button>
			<button onclick={() => more.open()}>Another drawer</button>
			<Drawer.Close>Cancel</Drawer.Close>
		</Drawer.Footer>
	{/snippet}
</Drawer.Content>

<Drawer.Content of={more} handleLabel="Close">
	{#snippet children()}
		<Drawer.Header>
			<Drawer.Title>On top</Drawer.Title>
			<Drawer.Description>The one below makes room.</Drawer.Description>
		</Drawer.Header>
	{/snippet}
</Drawer.Content>

<Drawer.Content of={list} snapPoints={['40%', 'full']} handleLabel="Resize">
	{#snippet children()}
		<Drawer.Header><Drawer.Title>Places</Drawer.Title></Drawer.Header>
		<Drawer.Body>
			{#each { length: 40 } as _, i (i)}<p>Place {i + 1}</p>{/each}
		</Drawer.Body>
	{/snippet}
</Drawer.Content>

{#snippet profileText({ name }: { name: string })}
	<Drawer.Title>{name}</Drawer.Title>
	<Drawer.Description>Edit your profile here.</Drawer.Description>
{/snippet}
{#if wide.current}
	<Dialog.Content of={profile} closeLabel="Close" children={profileText} />
{:else}
	<Drawer.Content of={profile} handleLabel="Close">
		{#snippet children(data)}<Drawer.Header>{@render profileText(data)}</Drawer.Header>{/snippet}
	</Drawer.Content>
{/if}
