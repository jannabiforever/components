<script lang="ts">
	import * as Dialog from '@jannabiforever/headless-ui/dialog';
	import * as Popover from '@jannabiforever/headless-ui/popover';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuTrigger
	} from '#lib/dropdown-menu/index.js';

	const popover = Popover.use({ outsideClick: 'close', focusOnOpen: 'move' });
	const outer = Dialog.use();
	const inner = Dialog.use();
</script>

<button onclick={() => outer.open()}>Open outer</button>

<button {@attach popover.trigger}>Open popover</button>
<button>Elsewhere</button>
<Popover.Content of={popover}>
	<h2>Popover</h2>
	<DropdownMenu>
		<DropdownMenuTrigger>Options</DropdownMenuTrigger>
		<DropdownMenuContent><DropdownMenuItem>Sort</DropdownMenuItem></DropdownMenuContent>
	</DropdownMenu>
</Popover.Content>

<Dialog.Content of={outer}>
	{#snippet children()}
		<h2>Outer</h2>
		<DropdownMenu>
			<DropdownMenuTrigger>Actions</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>Copy</DropdownMenuItem>
				<DropdownMenuItem onselect={() => inner.open()}>Rename</DropdownMenuItem>
				<DropdownMenuItem then="stay" onselect={() => inner.open()}>Preview</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	{/snippet}
</Dialog.Content>
<Dialog.Content of={inner}>
	{#snippet children()}<h2>Inner</h2><input aria-label="Name" />{/snippet}
</Dialog.Content>
