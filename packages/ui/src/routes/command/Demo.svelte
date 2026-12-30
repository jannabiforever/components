<script lang="ts">
	import { Command, CommandDialog, type CommandItem } from '#lib/command/index.js';
	import { useDialog } from '#lib/dialog/index.js';
	import { Icon, type IconName } from '#lib/icon/index.js';

	type AppCommand = CommandItem & { readonly icon?: IconName };

	const commands = [
		{
			label: 'Suggestions',
			items: [
				{ value: 'calendar', label: 'Open calendar', icon: 'calendar', keywords: ['date', '달력'] },
				{ value: 'emoji', label: 'Search emoji', icon: 'search' },
				{ value: 'calculator', label: 'Calculator', icon: 'plus', disabled: true }
			]
		},
		{
			label: 'Settings',
			items: [
				{ value: 'profile', label: 'Profile', shortcut: '⌘P' },
				{ value: 'billing', label: 'Billing', shortcut: '⌘B' },
				{ value: 'settings', label: 'Settings', shortcut: '⌘S' },
				{ value: 'korean', label: '한국어로 바꾸기', keywords: ['language'] }
			]
		}
	] as const satisfies readonly { label: string; items: readonly AppCommand[] }[];
	const files = Array.from({ length: 40 }, (_, index) => ({ value: index, label: `File ${index + 1}` }));

	let inline = $state('');
	let runs = $state(0);
	let file = $state<number>();
	let submits = $state(0);

	const palette = useDialog<void, AppCommand>();
	let chosen = $state('');
	let searched = $state('-');
	async function openPalette() {
		const command = await palette.open();
		chosen = command?.label ?? 'nothing';
	}

	// Stands in for a server.
	let search = $state('');
	let loading = $state(false);
	let results = $state.raw<CommandItem<string>[]>([]);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const people = $derived(['Ada', 'Grace', 'Linus'].filter((name) => name.toLowerCase().includes(search.toLowerCase())));
	$effect(() => {
		const found = people.map((name) => ({ value: name, label: name }));
		loading = true;
		timer = setTimeout(() => {
			results = found;
			loading = false;
		}, 300);
		return () => clearTimeout(timer);
	});
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key !== 'k' || !(event.metaKey || event.ctrlKey)) return;
		event.preventDefault();
		if (palette.current) palette.dismiss();
		else void openPalette();
	}}
/>

{#snippet row(command: AppCommand)}
	{#if command.icon}<Icon name={command.icon} />{/if}{command.label}
{/snippet}

<div class="demos">
	<section>
		<h2>In a dialog</h2>
		<button onclick={openPalette}>Open menu (⌘K or Ctrl+K)</button>
		<p>Chosen: <output data-testid="chosen">{chosen}</output>, searched: <output data-testid="searched">{searched}</output></p>
	</section>

	<section>
		<h2>On the page</h2>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				submits++;
			}}
		>
			<Command
				label="Commands"
				placeholder="Type a command or search..."
				empty="No results found."
				{commands}
				onchoose={(command) => {
					inline = command.value;
					runs++;
				}}
				item={row}
			/>
		</form>
		<p>
			Ran: <output data-testid="inline">{inline}</output>, times: <output data-testid="runs">{runs}</output>,
			forms sent: <output data-testid="submits">{submits}</output>
		</p>
	</section>

	<section>
		<h2>Scrolling</h2>
		<Command
			label="Files"
			placeholder="Search files..."
			empty="No files."
			ends="stop"
			commands={[{ label: 'Files', items: files }]}
			onchoose={(command) => (file = command.value)}
		/>
		<p>File: <output>{file}</output></p>
	</section>

	<section>
		<h2>Search on a server</h2>
		<Command
			label="People"
			placeholder="Search people..."
			empty="Nobody."
			loading={loading ? 'Searching...' : undefined}
			bind:query={search}
			commands={results}
			matcher={() => 'start'}
			onchoose={() => (search = '')}
		/>
	</section>
</div>

<CommandDialog
	of={palette}
	{commands}
	label="Command menu"
	placeholder="Type a command or search..."
	empty="No results found."
	closeLabel="Close"
	onsearch={(query) => (searched = query || 'nothing')}
	item={row}
/>

<style>
	.demos {
		display: grid;
		gap: 1rem;
		max-width: 28rem;
	}
</style>
