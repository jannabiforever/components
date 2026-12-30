<script lang="ts">
	import * as Dialog from '@jannabiforever/headless-ui/dialog';
	import {
		Menubar,
		MenubarContent,
		MenubarItem,
		MenubarMenu,
		MenubarTrigger
	} from '#lib/menubar/index.js';

	const dialog = Dialog.use();
</script>

<button onclick={() => dialog.open()}>Open</button>

<Dialog.Content of={dialog}>
	{#snippet children()}
		<Dialog.Title>Editor</Dialog.Title>
		<Menubar aria-label="Editor">
			<MenubarMenu>
				<MenubarTrigger>File</MenubarTrigger>
				<MenubarContent><MenubarItem>New</MenubarItem></MenubarContent>
			</MenubarMenu>
			<MenubarMenu>
				<MenubarTrigger>Edit</MenubarTrigger>
				<MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
			</MenubarMenu>
		</Menubar>
	{/snippet}
</Dialog.Content>
