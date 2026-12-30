// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { ContextMenuContent, ContextMenuTrigger } from './index.js';

type Content = ComponentProps<typeof ContextMenuContent>;
type Trigger = ComponentProps<typeof ContextMenuTrigger>;
declare const children: Content['children'];

export const named: Content = { 'aria-label': 'File', children };

// @ts-expect-error no button names the menu, so it needs a name
export const unnamed: Content = { children };

// @ts-expect-error it opens at the pointer, not on a side
export const side: Content = { 'aria-label': 'File', side: 'top', children };

// @ts-expect-error the menu handles this event, so another handler would be lost
export const handler: Trigger = { oncontextmenu: () => {}, children };
