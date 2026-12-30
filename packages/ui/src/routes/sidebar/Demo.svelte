<script lang="ts">
	import { collapsible, CollapsibleContent } from '#lib/collapsible/index.js';
	import * as Dialog from '#lib/dialog/index.js';
	import { Icon } from '#lib/icon/index.js';
	import * as Sidebar from '#lib/sidebar/index.js';

	let { side, variant }: { side: Sidebar.SidebarSide; variant: Sidebar.SidebarVariant } = $props();

	const id = $props.id();
	const sidebar = Sidebar.use();
	const confirm = Dialog.use();
	const docs = collapsible(`${id}-docs`, { open: true });
	const pages = [
		{ name: 'Search', icon: 'search', hash: '#search' },
		{ name: 'Calendar', icon: 'calendar', hash: '#calendar' }
	] as const;
	let current = $state('#calendar');
</script>

<svelte:window onhashchange={() => (current = location.hash)} />

<Sidebar.Root {side} {variant} railLabel="Toggle sidebar" closeLabel="Close">
	<Sidebar.Header>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton size="lg" tooltip="Acme Inc">
					<Icon name="chevrons-up-down" /><span>Acme Inc</span>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Header>
	<Sidebar.Content>
		<Sidebar.Group label="Application">
			<Sidebar.Menu>
				{#each pages as page (page.hash)}
					<Sidebar.MenuItem>
						<Sidebar.MenuLink href={page.hash} current={current === page.hash} tooltip={page.name}>
							<Icon name={page.icon} /><span>{page.name}</span>
						</Sidebar.MenuLink>
						{#if page.name === 'Calendar'}<Sidebar.MenuBadge>24</Sidebar.MenuBadge>{/if}
					</Sidebar.MenuItem>
				{/each}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton {...docs.trigger} tooltip="Documentation">
						<Icon name="chevron-down" /><span>Documentation</span>
					</Sidebar.MenuButton>
					<CollapsibleContent of={docs}>
						<Sidebar.MenuSub>
							<Sidebar.MenuItem>
								<Sidebar.MenuSubLink href="#install"><span>Installation</span></Sidebar.MenuSubLink>
							</Sidebar.MenuItem>
							<Sidebar.MenuItem>
								<Sidebar.MenuSubLink href="#theme"><span>Theming</span></Sidebar.MenuSubLink>
							</Sidebar.MenuItem>
						</Sidebar.MenuSub>
					</CollapsibleContent>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Group>
		<Sidebar.Group label="Projects">
			{#snippet action()}
				<Sidebar.MenuAction label="Add project"><Icon name="plus" /></Sidebar.MenuAction>
			{/snippet}
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<Sidebar.MenuLink href="#design" tooltip="Design engineering">
						<Icon name="dot" /><span>Design engineering with a very long name</span>
					</Sidebar.MenuLink>
					<Sidebar.MenuAction label="More about Design engineering" appear="hover">
						<Icon name="ellipsis" />
					</Sidebar.MenuAction>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Group>
	</Sidebar.Content>
	<Sidebar.Footer>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton tooltip="Jungin"><Icon name="check" /><span>Jungin</span></Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Footer>
</Sidebar.Root>

<Sidebar.Inset>
	<div class="page">
		<Sidebar.Trigger label="Toggle sidebar" />
		<p>State: <output data-testid="state">{sidebar.state.screen} {sidebar.state.view}</output></p>
		<p>
			<button onclick={sidebar.toggle}>app toggle</button>
			<button onclick={() => confirm.open()}>open dialog</button>
		</p>
	</div>
</Sidebar.Inset>

<Dialog.Content of={confirm} closeLabel="Close">
	{#snippet children()}<Dialog.Title>Another dialog</Dialog.Title>{/snippet}
</Dialog.Content>

<style>
	.page {
		padding: calc(var(--ui-space) * 4);
	}
</style>
