// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import { Item, Link, Root, use } from './index.js';

declare const children: Snippet;
declare const internals: Parameters<typeof Link>[0];

export function wrong() {
	const menu = use<'products' | 'company'>({ opens: { on: 'click' } });
	Item(internals, { of: menu, value: 'company', children });
	// @ts-expect-error not a panel
	Item(internals, { of: menu, value: 'compnay', children });
	// @ts-expect-error a page can have several navigations, so each needs a name
	Root(internals, { of: menu, children });
	// @ts-expect-error a link goes somewhere
	Link(internals, { children });
	// @ts-expect-error the links of a website are pages, not steps
	Link(internals, { href: '/', 'aria-current': 'step' });
	// @ts-expect-error not a rule
	use({ ends: 'loop' });
}
