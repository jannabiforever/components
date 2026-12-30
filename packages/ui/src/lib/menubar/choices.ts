import type { MenubarChoices } from '@jannabiforever/headless-ui/menubar';
import { menuChoices } from '../menu/index.js';

/** How a `Menubar` behaves unless it says otherwise. */
export const menubarChoices = {
	ends: 'wrap',
	disabledMenus: 'skip',
	hover: 'switch',
	menus: menuChoices
} as const satisfies MenubarChoices;
