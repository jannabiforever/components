<script lang="ts">
	import { useCollapsible, CollapsibleContent } from '#lib/collapsible/index.js';
	import { DialogContent, DialogTitle, useDialog } from '#lib/dialog/index.js';
	import { Icon } from '#lib/icon/index.js';
	import {
		Sidebar,
		SidebarContent,
		SidebarFooter,
		SidebarGroup,
		SidebarHeader,
		SidebarInset,
		SidebarMenu,
		SidebarMenuAction,
		SidebarMenuBadge,
		SidebarMenuButton,
		SidebarMenuItem,
		SidebarMenuLink,
		SidebarMenuSub,
		SidebarMenuSubLink,
		type SidebarSide,
		SidebarTrigger,
		type SidebarVariant,
		useSidebar
	} from '#lib/sidebar/index.js';

	let { side, variant }: { side: SidebarSide; variant: SidebarVariant } = $props();

	const id = $props.id();
	const sidebar = useSidebar();
	const confirm = useDialog();
	const docs = useCollapsible(`${id}-docs`, { open: true });
	const pages = [
		{ name: 'Search', icon: 'search', hash: '#search' },
		{ name: 'Calendar', icon: 'calendar', hash: '#calendar' }
	] as const;
	let current = $state('#calendar');
</script>

<svelte:window onhashchange={() => (current = location.hash)} />

<Sidebar {side} {variant} railLabel="Toggle sidebar" closeLabel="Close">
	<SidebarHeader>
		<SidebarMenu>
			<SidebarMenuItem>
				<SidebarMenuButton size="lg" tooltip="Acme Inc">
					<Icon name="chevrons-up-down" /><span>Acme Inc</span>
				</SidebarMenuButton>
			</SidebarMenuItem>
		</SidebarMenu>
	</SidebarHeader>
	<SidebarContent>
		<SidebarGroup label="Application">
			<SidebarMenu>
				{#each pages as page (page.hash)}
					<SidebarMenuItem>
						<SidebarMenuLink href={page.hash} current={current === page.hash} tooltip={page.name}>
							<Icon name={page.icon} /><span>{page.name}</span>
						</SidebarMenuLink>
						{#if page.name === 'Calendar'}<SidebarMenuBadge>24</SidebarMenuBadge>{/if}
					</SidebarMenuItem>
				{/each}
				<SidebarMenuItem>
					<SidebarMenuButton {...docs.trigger} tooltip="Documentation">
						<Icon name="chevron-down" /><span>Documentation</span>
					</SidebarMenuButton>
					<CollapsibleContent of={docs}>
						<SidebarMenuSub>
							<SidebarMenuItem>
								<SidebarMenuSubLink href="#install"><span>Installation</span></SidebarMenuSubLink>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuSubLink href="#theme"><span>Theming</span></SidebarMenuSubLink>
							</SidebarMenuItem>
						</SidebarMenuSub>
					</CollapsibleContent>
				</SidebarMenuItem>
			</SidebarMenu>
		</SidebarGroup>
		<SidebarGroup label="Projects">
			{#snippet action()}
				<SidebarMenuAction label="Add project"><Icon name="plus" /></SidebarMenuAction>
			{/snippet}
			<SidebarMenu>
				<SidebarMenuItem>
					<SidebarMenuLink href="#design" tooltip="Design engineering">
						<Icon name="dot" /><span>Design engineering with a very long name</span>
					</SidebarMenuLink>
					<SidebarMenuAction label="More about Design engineering" appear="hover">
						<Icon name="ellipsis" />
					</SidebarMenuAction>
				</SidebarMenuItem>
			</SidebarMenu>
		</SidebarGroup>
	</SidebarContent>
	<SidebarFooter>
		<SidebarMenu>
			<SidebarMenuItem>
				<SidebarMenuButton tooltip="Jungin"><Icon name="check" /><span>Jungin</span></SidebarMenuButton>
			</SidebarMenuItem>
		</SidebarMenu>
	</SidebarFooter>
</Sidebar>

<SidebarInset>
	<div class="page">
		<SidebarTrigger label="Toggle sidebar" />
		<p>State: <output data-testid="state">{sidebar.state.screen} {sidebar.state.view}</output></p>
		<p>
			<button onclick={sidebar.toggle}>app toggle</button>
			<button onclick={() => confirm.open()}>open dialog</button>
		</p>
	</div>
</SidebarInset>

<DialogContent of={confirm} closeLabel="Close">
	{#snippet children()}<DialogTitle>Another dialog</DialogTitle>{/snippet}
</DialogContent>

<style>
	.page {
		padding: calc(var(--ui-space) * 4);
	}
</style>
