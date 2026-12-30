<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { Icon } from '#lib/icon/index.js';
	import {
		NavigationMenu,
		NavigationMenuContent,
		NavigationMenuItem,
		NavigationMenuLink,
		NavigationMenuTrigger,
		useNavigationMenu
	} from '#lib/navigation-menu/index.js';

	const main = useNavigationMenu<'start' | 'components' | 'tasks'>();
	const click = useNavigationMenu<'products' | 'company'>({ opens: { on: 'click' } });
	const arabic = useNavigationMenu<'products' | 'company'>();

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
		<NavigationMenuLink href="?at={name}" aria-current={current(name)}>
			<strong>{title}</strong>
			<small>{text}</small>
		</NavigationMenuLink>
	</li>
{/snippet}

<h1>Navigation Menu</h1>

<section>
	<NavigationMenu of={main} label="Main">
		<NavigationMenuItem of={main} value="start">
			<NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
			<NavigationMenuContent>
				<ul class="narrow">
					{@render described('introduction', 'Introduction', 'What it is, and who it is for.')}
					{@render described('installation', 'Installation', 'Add it to your app.')}
					{@render described('theming', 'Theming', 'Change the colours, corners and spacing.')}
				</ul>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<NavigationMenuItem of={main} value="components">
			<NavigationMenuTrigger>Components</NavigationMenuTrigger>
			<NavigationMenuContent>
				<ul class="wide">
					{#each components as [name, title, text] (name)}{@render described(name, title, text)}{/each}
				</ul>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<NavigationMenuItem of={main} value="tasks">
			<NavigationMenuTrigger>With icons</NavigationMenuTrigger>
			<NavigationMenuContent>
				<ul>
					<li><NavigationMenuLink href="?at=search"><Icon name="search" /> Search</NavigationMenuLink></li>
					<li><NavigationMenuLink href="?at=calendar"><Icon name="calendar" /> Calendar</NavigationMenuLink></li>
					<li><NavigationMenuLink href="?at=done"><Icon name="check" /> Done</NavigationMenuLink></li>
				</ul>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<li><NavigationMenuLink href="?at=docs" aria-current={current('docs')}>Docs</NavigationMenuLink></li>
	</NavigationMenu>
</section>

<h2>Only on click</h2>
<section>
	<NavigationMenu of={click} label="Only on click">
		<NavigationMenuItem of={click} value="products">
			<NavigationMenuTrigger>Products</NavigationMenuTrigger>
			<NavigationMenuContent>
				<NavigationMenuLink href="?at=chairs">Chairs</NavigationMenuLink>
				<NavigationMenuLink href="?at=tables">Tables</NavigationMenuLink>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<NavigationMenuItem of={click} value="company">
			<NavigationMenuTrigger>Company</NavigationMenuTrigger>
			<NavigationMenuContent>
				<NavigationMenuLink href="?at=about">About us</NavigationMenuLink>
				<NavigationMenuLink href="?at=jobs">Jobs</NavigationMenuLink>
			</NavigationMenuContent>
		</NavigationMenuItem>
	</NavigationMenu>
</section>

<h2>Right to left</h2>
<section dir="rtl" lang="ar">
	<NavigationMenu of={arabic} label="الموقع">
		<NavigationMenuItem of={arabic} value="products">
			<NavigationMenuTrigger>المنتجات</NavigationMenuTrigger>
			<NavigationMenuContent>
				<NavigationMenuLink href="?at=chairs">كراسي غرفة الطعام</NavigationMenuLink>
				<NavigationMenuLink href="?at=tables">طاولات</NavigationMenuLink>
			</NavigationMenuContent>
		</NavigationMenuItem>
		<NavigationMenuItem of={arabic} value="company">
			<NavigationMenuTrigger>الشركة</NavigationMenuTrigger>
			<NavigationMenuContent>
				<NavigationMenuLink href="?at=about">من نحن</NavigationMenuLink>
			</NavigationMenuContent>
		</NavigationMenuItem>
	</NavigationMenu>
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
