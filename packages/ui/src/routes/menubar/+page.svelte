<script lang="ts">
	import {
		Menubar,
		MenubarCheckboxItem,
		MenubarContent,
		MenubarItem,
		MenubarMenu,
		MenubarRadioGroup,
		MenubarSeparator,
		MenubarShortcut,
		MenubarSub,
		MenubarSubContent,
		MenubarSubTrigger,
		MenubarTrigger,
		menubarChoices
	} from '#lib/menubar/index.js';

	const people = ['Andy', 'Benoit', 'Luis'] as const;
	let person = $state<(typeof people)[number]>('Benoit');
	let bookmarks = $state(false);
	let fullUrls = $state(true);
	let log = $state<string[]>([]);
	let clicks = $state(0);
	let edit = $state<MenubarMenu>();
</script>

<h1>Menubar</h1>

<div class="demos">
	<Menubar aria-label="Browser">
		<MenubarMenu onopenchange={(open) => log.push(open ? '+file' : '-file')}>
			<MenubarTrigger>File</MenubarTrigger>
			<MenubarContent>
				<MenubarItem onselect={() => log.push('tab')}>
					New tab <MenubarShortcut>⌘T</MenubarShortcut>
				</MenubarItem>
				<MenubarItem>New window <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
				<MenubarItem disabled>New incognito window</MenubarItem>
				<MenubarSeparator />
				<MenubarSub>
					<MenubarSubTrigger>Share</MenubarSubTrigger>
					<MenubarSubContent>
						<MenubarItem>Email link</MenubarItem>
						<MenubarItem>Messages</MenubarItem>
					</MenubarSubContent>
				</MenubarSub>
				<MenubarSeparator />
				<MenubarItem>Print… <MenubarShortcut>⌘P</MenubarShortcut></MenubarItem>
			</MenubarContent>
		</MenubarMenu>
		<MenubarMenu bind:this={edit}>
			<MenubarTrigger>Edit</MenubarTrigger>
			<MenubarContent>
				<MenubarItem>Undo <MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
				<MenubarItem>Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
			</MenubarContent>
		</MenubarMenu>
		<MenubarMenu disabled>
			<MenubarTrigger>History</MenubarTrigger>
			<MenubarContent><MenubarItem>Back</MenubarItem></MenubarContent>
		</MenubarMenu>
		<MenubarMenu>
			<MenubarTrigger>View</MenubarTrigger>
			<MenubarContent>
				<MenubarCheckboxItem bind:checked={bookmarks}>Bookmarks bar</MenubarCheckboxItem>
				<MenubarCheckboxItem bind:checked={fullUrls}>Full URLs</MenubarCheckboxItem>
			</MenubarContent>
		</MenubarMenu>
		<MenubarMenu>
			<MenubarTrigger>Profiles</MenubarTrigger>
			<MenubarContent>
				<MenubarRadioGroup options={people} bind:value={person} aria-label="Profile">
					{#snippet children(option)}{option}{/snippet}
				</MenubarRadioGroup>
			</MenubarContent>
		</MenubarMenu>
	</Menubar>

	<Menubar
		aria-label="Strict"
		choices={{ ...menubarChoices, ends: 'stop', disabledMenus: 'reach', hover: 'stay' }}
	>
		<MenubarMenu>
			<MenubarTrigger>One</MenubarTrigger>
			<MenubarContent><MenubarItem>First</MenubarItem></MenubarContent>
		</MenubarMenu>
		<MenubarMenu disabled>
			<MenubarTrigger>Two</MenubarTrigger>
			<MenubarContent><MenubarItem>Second</MenubarItem></MenubarContent>
		</MenubarMenu>
		<MenubarMenu>
			<MenubarTrigger>Three</MenubarTrigger>
			<MenubarContent><MenubarItem>Third</MenubarItem></MenubarContent>
		</MenubarMenu>
	</Menubar>

	<Menubar aria-label="RTL" dir="rtl">
		<MenubarMenu>
			<MenubarTrigger>ملف</MenubarTrigger>
			<MenubarContent><MenubarItem>جديد</MenubarItem></MenubarContent>
		</MenubarMenu>
		<MenubarMenu>
			<MenubarTrigger>تحرير</MenubarTrigger>
			<MenubarContent><MenubarItem>تراجع</MenubarItem></MenubarContent>
		</MenubarMenu>
	</Menubar>

	<!-- Out of the way of the open menus. -->
	<div class="outside">
		<button onclick={() => clicks++}>Outside {clicks}</button>
		<button onclick={() => edit?.open('last')}>Open Edit</button>
	</div>
</div>

<p data-testid="log">{log.join(',')}</p>
<p data-testid="view">{bookmarks} {fullUrls} {person}</p>

<style>
	.demos {
		display: grid;
		justify-items: start;
		gap: calc(var(--ui-space) * 6);
		margin-top: calc(var(--ui-space) * 4);
	}
	.outside {
		justify-self: end;
	}
</style>
