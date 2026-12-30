// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type {
	SidebarGroupProps,
	SidebarMenuActionProps,
	SidebarMenuLinkProps,
	SidebarProviderProps,
	SidebarTriggerProps
} from './index.js';

declare const children: Snippet;

({ label: 'Main', shortcut: null, children }) satisfies SidebarProviderProps;
// @ts-expect-error the shortcut must be chosen or turned off
({ label: 'Main', children }) satisfies SidebarProviderProps;
// @ts-expect-error the look decides where narrow begins
({ label: 'Main', shortcut: null, narrow: 'width < 1px', children }) satisfies SidebarProviderProps;

({ label: 'Toggle sidebar' }) satisfies SidebarTriggerProps;
// @ts-expect-error it is only an icon, so it needs a label
({}) satisfies SidebarTriggerProps;
// @ts-expect-error it is only an icon, so it needs a label
({ children }) satisfies SidebarMenuActionProps;

({ href: '/', current: true, children }) satisfies SidebarMenuLinkProps;
// @ts-expect-error without `href` it is a MenuButton
({ children }) satisfies SidebarMenuLinkProps;
// @ts-expect-error `current` sets this
({ href: '/', 'aria-current': 'page', children }) satisfies SidebarMenuLinkProps;
// @ts-expect-error `label` names the group
({ label: 'Projects', 'aria-label': 'Projects', children }) satisfies SidebarGroupProps;
