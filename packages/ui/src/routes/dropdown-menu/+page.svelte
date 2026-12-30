<script lang="ts">
	import {
		DropdownMenu,
		DropdownMenuCheckboxItem,
		DropdownMenuContent,
		DropdownMenuCustomTrigger,
		DropdownMenuGroup,
		DropdownMenuItem,
		DropdownMenuLabel,
		DropdownMenuLinkItem,
		DropdownMenuRadioGroup,
		DropdownMenuSeparator,
		DropdownMenuShortcut,
		DropdownMenuSub,
		DropdownMenuSubContent,
		DropdownMenuSubTrigger,
		DropdownMenuTrigger,
		menuChoices
	} from '#lib/dropdown-menu/index.js';
	import { Icon } from '#lib/icon/index.js';

	const positions = ['top', 'bottom', 'right'] as const;
	const names = { top: 'Top', bottom: 'Bottom', right: 'Right' };
	let position = $state<(typeof positions)[number]>('bottom');
	let statusBar = $state(true);
	let panel = $state(false);
	let log = $state<string[]>([]);
	let clicks = $state(0);
</script>

<h1>Dropdown menu</h1>

<div class="row">
	<DropdownMenu>
		<DropdownMenuTrigger class="trigger">Account</DropdownMenuTrigger>
		<DropdownMenuContent>
			<DropdownMenuGroup>
				<DropdownMenuLabel>My account</DropdownMenuLabel>
				<DropdownMenuItem onselect={() => log.push('profile')}>
					Profile <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
				</DropdownMenuItem>
				<DropdownMenuItem onselect={() => log.push('billing')}>
					Billing <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
				</DropdownMenuItem>
			</DropdownMenuGroup>
			<DropdownMenuSeparator />
			<DropdownMenuItem onselect={() => log.push('team')}>Team</DropdownMenuItem>
			<DropdownMenuSub>
				<DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
				<DropdownMenuSubContent>
					<DropdownMenuItem onselect={() => log.push('email')}>Email</DropdownMenuItem>
					<DropdownMenuItem onselect={() => log.push('message')}>Message</DropdownMenuItem>
					<DropdownMenuSub>
						<DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
						<DropdownMenuSubContent>
							<DropdownMenuItem onselect={() => log.push('calendar')}>Calendar</DropdownMenuItem>
							<DropdownMenuItem onselect={() => log.push('slack')}>Slack</DropdownMenuItem>
						</DropdownMenuSubContent>
					</DropdownMenuSub>
				</DropdownMenuSubContent>
			</DropdownMenuSub>
			<DropdownMenuLinkItem href="/icon">Icons</DropdownMenuLinkItem>
			<DropdownMenuItem disabled onselect={() => log.push('api')}>API</DropdownMenuItem>
			<DropdownMenuSeparator />
			<DropdownMenuItem variant="destructive" onselect={() => log.push('delete')}>
				<Icon name="x" /> Delete
			</DropdownMenuItem>
		</DropdownMenuContent>
	</DropdownMenu>

	<DropdownMenu
		choices={{ ...menuChoices, escape: 'all-levels', ends: 'stop', outsideClick: 'close-and-click' }}
	>
		<DropdownMenuCustomTrigger>
			{#snippet children(props)}<button {...props} class="trigger">View</button>{/snippet}
		</DropdownMenuCustomTrigger>
		<DropdownMenuContent align="end">
			<DropdownMenuGroup>
				<DropdownMenuLabel>Show</DropdownMenuLabel>
				<DropdownMenuCheckboxItem bind:checked={statusBar}>Status bar</DropdownMenuCheckboxItem>
				<DropdownMenuCheckboxItem bind:checked={panel}>Panel</DropdownMenuCheckboxItem>
			</DropdownMenuGroup>
			<DropdownMenuSeparator />
			<DropdownMenuRadioGroup options={positions} bind:value={position}>
				{#snippet label()}<DropdownMenuLabel>Panel position</DropdownMenuLabel>{/snippet}
				{#snippet children(option)}{names[option]}{/snippet}
			</DropdownMenuRadioGroup>
			<DropdownMenuSub>
				<DropdownMenuSubTrigger inset>Zoom</DropdownMenuSubTrigger>
				<DropdownMenuSubContent>
					<DropdownMenuItem then="stay" onselect={() => log.push('in')}>Zoom in</DropdownMenuItem>
				</DropdownMenuSubContent>
			</DropdownMenuSub>
		</DropdownMenuContent>
	</DropdownMenu>

	<div dir="rtl">
		<DropdownMenu>
			<DropdownMenuTrigger class="trigger">قائمة</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>واحد</DropdownMenuItem>
				<DropdownMenuSub>
					<DropdownMenuSubTrigger>اثنان</DropdownMenuSubTrigger>
					<DropdownMenuSubContent><DropdownMenuItem>ثلاثة</DropdownMenuItem></DropdownMenuSubContent>
				</DropdownMenuSub>
			</DropdownMenuContent>
		</DropdownMenu>
	</div>

	<button onclick={() => clicks++}>Outside {clicks}</button>
</div>

<p data-testid="log">{log.join(',')}</p>
<p data-testid="view">{statusBar} {panel} {position}</p>

<style>
	.row {
		display: flex;
		gap: calc(var(--ui-space) * 4);
		margin-top: calc(var(--ui-space) * 4);
	}
	.row :global(.trigger) {
		height: var(--ui-control-md);
		padding: 0 calc(var(--ui-space) * 4);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: var(--ui-foreground);
		font: inherit;
		font-size: var(--ui-text-sm);
	}
	.row :global(.trigger:focus-visible) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
