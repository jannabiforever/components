<script lang="ts">
	import * as Dialog from '@jannabiforever/headless-ui/dialog';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '#lib/dropdown-menu/index.js';

	const outer = Dialog.use();
	const inner = Dialog.use();
</script>

<button onclick={() => outer.open()}>Open outer</button>

<Dialog.Content of={outer}>
	{#snippet children()}
		<h2>Outer</h2>
		<DropdownMenu>
			<DropdownMenuTrigger>Actions</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>Copy</DropdownMenuItem>
				<DropdownMenuItem onselect={() => inner.open()}>Rename</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	{/snippet}
</Dialog.Content>
<Dialog.Content of={inner}>
	{#snippet children()}<h2>Inner</h2><input aria-label="Name" />{/snippet}
</Dialog.Content>
