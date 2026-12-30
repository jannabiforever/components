// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import { menubarChoices, type Menubar, type MenubarTrigger } from './index.js';

declare const children: ComponentProps<typeof Menubar>['children'];

export const changed: ComponentProps<typeof Menubar> = {
	choices: { ...menubarChoices, hover: 'stay' },
	children
};

// @ts-expect-error a bar that changes one choice still states the others
export const partial: ComponentProps<typeof Menubar> = { choices: { hover: 'stay' }, children };

// @ts-expect-error the menu is disabled, not only its trigger
export const disabled: ComponentProps<typeof MenubarTrigger> = { disabled: true, children };
