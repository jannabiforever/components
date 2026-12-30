import type { MenuChoices } from '@jannabiforever/headless-ui/menu';

/** How every menu in this package behaves unless it says otherwise. */
export const menuChoices = {
	escape: 'one-level',
	ends: 'wrap',
	disabledItems: 'skip',
	tab: 'close',
	outsideClick: 'close-only',
	select: { item: 'close', checkbox: 'stay', radio: 'stay' }
} as const satisfies MenuChoices;
