<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { Icon } from '#lib/icon/index.js';
	import * as NavigationMenu from '#lib/navigation-menu/index.js';

	const main = NavigationMenu.use<'start' | 'components' | 'tasks'>();
	const click = NavigationMenu.use<'products' | 'company'>({ opens: { on: 'click' } });
	const arabic = NavigationMenu.use<'products' | 'company'>();

	// For the back button. A link in a panel closes it by itself.
	onNavigate(main.close);

	const at = $derived(page.url.searchParams.get('at') ?? 'docs');
	const current = (name: string) => (at === name ? 'page' : undefined);

	const components = [
		['alert-dialog', 'Alert Dialog', 'Asks before something that cannot be undone.'],
		['hover-card', 'Hover Card', 'Shows more about a link before it is opened.'],
		['progress', 'Progress', 'How far a task has come.'],
		['scroll-area', 'Scroll Area', 'A box with its own scroll bar.'],
		['tabs', 'Tabs', 'Several panels in the place of one.'],
		['tooltip', 'Tooltip', 'A few words about a control.']
	] as const;
</script>

{#snippet described(name: string, title: string, text: string)}
	<li>
		<NavigationMenu.Link href="?at={name}" aria-current={current(name)}>
			<strong>{title}</strong>
			<small>{text}</small>
		</NavigationMenu.Link>
	</li>
{/snippet}

<h1>Navigation Menu</h1>

<section>
	<NavigationMenu.Root of={main} label="Main">
		<NavigationMenu.Item of={main} value="start">
			<NavigationMenu.Trigger>Getting started</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<ul class="narrow">
					{@render described('introduction', 'Introduction', 'What it is, and who it is for.')}
					{@render described('installation', 'Installation', 'Add it to your app.')}
					{@render described('theming', 'Theming', 'Change the colours, corners and spacing.')}
				</ul>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item of={main} value="components">
			<NavigationMenu.Trigger>Components</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<ul class="wide">
					{#each components as [name, title, text] (name)}{@render described(name, title, text)}{/each}
				</ul>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item of={main} value="tasks">
			<NavigationMenu.Trigger>With icons</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<ul>
					<li><NavigationMenu.Link href="?at=search"><Icon name="search" /> Search</NavigationMenu.Link></li>
					<li><NavigationMenu.Link href="?at=calendar"><Icon name="calendar" /> Calendar</NavigationMenu.Link></li>
					<li><NavigationMenu.Link href="?at=done"><Icon name="check" /> Done</NavigationMenu.Link></li>
				</ul>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<li><NavigationMenu.Link href="?at=docs" aria-current={current('docs')}>Docs</NavigationMenu.Link></li>
	</NavigationMenu.Root>
</section>

<h2>Only on click</h2>
<section>
	<NavigationMenu.Root of={click} label="Only on click">
		<NavigationMenu.Item of={click} value="products">
			<NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="?at=chairs">Chairs</NavigationMenu.Link>
				<NavigationMenu.Link href="?at=tables">Tables</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item of={click} value="company">
			<NavigationMenu.Trigger>Company</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="?at=about">About us</NavigationMenu.Link>
				<NavigationMenu.Link href="?at=jobs">Jobs</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
	</NavigationMenu.Root>
</section>

<h2>Right to left</h2>
<section dir="rtl" lang="ar">
	<NavigationMenu.Root of={arabic} label="الموقع">
		<NavigationMenu.Item of={arabic} value="products">
			<NavigationMenu.Trigger>المنتجات</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="?at=chairs">كراسي غرفة الطعام</NavigationMenu.Link>
				<NavigationMenu.Link href="?at=tables">طاولات</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item of={arabic} value="company">
			<NavigationMenu.Trigger>الشركة</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="?at=about">من نحن</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
	</NavigationMenu.Root>
</section>

<style>
	h2 {
		margin-top: calc(var(--ui-space) * 12);
		font-size: var(--ui-text-sm);
		color: var(--ui-muted-foreground);
	}
	.narrow {
		width: 24rem;
		max-width: 100%;
	}
	.wide {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
		gap: var(--ui-space);
		width: 34rem;
		max-width: 100%;
	}
	strong {
		display: block;
		font-weight: 500;
	}
	small {
		color: var(--ui-muted-foreground);
		font-size: inherit;
	}
</style>
