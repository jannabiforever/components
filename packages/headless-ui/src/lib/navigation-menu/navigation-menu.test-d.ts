// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps, Snippet } from 'svelte';
import Item from './Item.svelte';
import { useNavigationMenu } from './navigation-menu.svelte.js';
import Root from './Root.svelte';
import type { NavigationMenuRules } from './rules.js';
import type Trigger from './Trigger.svelte';

declare const children: Snippet;
declare const internals: Parameters<typeof Item>[0];
declare const rules: NavigationMenuRules;

export function wrong() {
	const menu = useNavigationMenu<'products' | 'company'>(rules);
	menu.open('company');
	// @ts-expect-error not a panel
	menu.open('compnay');

	// The compiler checks markup the same way.
	Item(internals, { of: menu, value: 'products', children });
	// @ts-expect-error not a panel
	Item(internals, { of: menu, value: 'product', children });

	// @ts-expect-error a page can have several navigations, so each needs a name
	Root(internals, { of: menu, children });

	const rest = { ends: 'stop', outsideClick: 'close', linkClick: 'close' } as const;
	useNavigationMenu({ opens: { on: 'click' }, ...rest });
	// @ts-expect-error hover needs its delays
	useNavigationMenu({ opens: { on: 'hover' }, ...rest });
	// @ts-expect-error a click has no delay
	useNavigationMenu({ opens: { on: 'click', openDelay: 100 }, ...rest });
	// @ts-expect-error every rule has to be written down
	useNavigationMenu({ opens: { on: 'click' }, ends: 'stop', outsideClick: 'close' });
}

type TriggerProps = ComponentProps<typeof Trigger>;
// @ts-expect-error these are links of a website, not a menu of commands
export const role: Pick<TriggerProps, 'role'> = {};
// @ts-expect-error a disabled button would still open on hover
export const disabled: Pick<TriggerProps, 'disabled'> = {};
