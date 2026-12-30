// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { DropdownMenuItem, DropdownMenuLinkItem, DropdownMenuRadioGroup } from './index.js';

type Radio = ComponentProps<typeof DropdownMenuRadioGroup<'top' | 'bottom'>>;
declare const children: Radio['children'];

// @ts-expect-error not one of the options
export const wrongValue: Radio = { options: ['top', 'bottom'], value: 'left', children };

type Item = ComponentProps<typeof DropdownMenuItem>;
// @ts-expect-error not a variant
export const wrongVariant: Item['variant'] = 'danger';

// @ts-expect-error a link needs an address
export const noAddress: ComponentProps<typeof DropdownMenuLinkItem>['href'] = undefined;
