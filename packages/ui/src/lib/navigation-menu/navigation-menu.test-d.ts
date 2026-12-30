// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	useNavigationMenu
} from './index.js';

declare const children: Snippet;
declare const internals: Parameters<typeof NavigationMenuLink>[0];

export function wrong() {
	const menu = useNavigationMenu<'products' | 'company'>({ opens: { on: 'click' } });
	NavigationMenuItem(internals, { of: menu, value: 'company', children });
	// @ts-expect-error not a panel
	NavigationMenuItem(internals, { of: menu, value: 'compnay', children });
	// @ts-expect-error a page can have several navigations, so each needs a name
	NavigationMenu(internals, { of: menu, children });
	// @ts-expect-error a link goes somewhere
	NavigationMenuLink(internals, { children });
	// @ts-expect-error the links of a website are pages, not steps
	NavigationMenuLink(internals, { href: '/', 'aria-current': 'step' });
	// @ts-expect-error not a rule
	useNavigationMenu({ ends: 'loop' });
}
