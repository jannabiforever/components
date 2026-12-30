<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import * as NavigationMenu from '#lib/navigation-menu/index.js';

	const rules = { ends: 'wrap', outsideClick: 'close', linkClick: 'close' } as const;
	const main = NavigationMenu.use<'products' | 'company'>({
		opens: { on: 'hover', openDelay: 200, closeDelay: 300, skipDelayFor: 300 },
		...rules
	});
	const clicked = NavigationMenu.use<'one' | 'two'>({
		opens: { on: 'click' },
		ends: 'stop',
		outsideClick: 'stay',
		linkClick: 'stay'
	});
	const arabic = NavigationMenu.use<'one' | 'two'>({ opens: { on: 'click' }, ...rules });

	onNavigate(main.close);
	const at = $derived(page.url.searchParams.get('at'));
	let shown = $state(true);
</script>

<h1>Navigation menu</h1>

{#snippet link(name: string)}
	<a href="?at={name}" aria-current={at === name ? 'page' : undefined}>{name}</a>
{/snippet}

<NavigationMenu.Root of={main} label="Main">
	<NavigationMenu.Item of={main} value="products">
		<NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
		<NavigationMenu.Content align="start" gap={12}>
			<p>All products</p>
			{@render link('chairs')}
			{@render link('tables')}
			{@render link('lamps')}
		</NavigationMenu.Content>
	</NavigationMenu.Item>
	{#if shown}
		<NavigationMenu.Item of={main} value="company">
			<NavigationMenu.Trigger>Company</NavigationMenu.Trigger>
			<NavigationMenu.Content align="start" gap={12}>
				{@render link('about')}
				{@render link('jobs')}
			</NavigationMenu.Content>
		</NavigationMenu.Item>
	{/if}
	<li hidden><a href="?at=hidden">hidden</a></li>
	<li>{@render link('prices')}</li>
</NavigationMenu.Root>
<p>
	Open: <output>{main.value ?? 'none'}</output>
	<button onclick={() => main.open('company')}>Open company</button>
	<button onclick={() => setTimeout(() => (shown = false), 300)}>Remove company soon</button>
	<input aria-label="Search" />
</p>

<h2>On click only</h2>
<NavigationMenu.Root of={clicked} label="Clicked">
	<NavigationMenu.Item of={clicked} value="one">
		<NavigationMenu.Trigger>One</NavigationMenu.Trigger>
		<NavigationMenu.Content>{@render link('first')}</NavigationMenu.Content>
	</NavigationMenu.Item>
	<NavigationMenu.Item of={clicked} value="two">
		<NavigationMenu.Trigger>Two</NavigationMenu.Trigger>
		<NavigationMenu.Content>{@render link('second')}</NavigationMenu.Content>
	</NavigationMenu.Item>
</NavigationMenu.Root>

<h2>Right to left</h2>
<div dir="rtl">
	<NavigationMenu.Root of={arabic} label="Arabic">
		<NavigationMenu.Item of={arabic} value="one">
			<NavigationMenu.Trigger>واحد</NavigationMenu.Trigger>
			<NavigationMenu.Content align="start">{@render link('a')}</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item of={arabic} value="two">
			<NavigationMenu.Trigger>اثنان</NavigationMenu.Trigger>
			<NavigationMenu.Content align="start">{@render link('b')}</NavigationMenu.Content>
		</NavigationMenu.Item>
	</NavigationMenu.Root>
</div>

<style>
	:global(nav > ul) {
		display: flex;
		gap: 1rem;
		list-style: none;
	}
	h2 {
		margin-top: 8rem;
	}
</style>
