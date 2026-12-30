import { createContext } from 'svelte';
import type { SidebarSide } from './types.js';

/** What the rows need to know about the `Root` they are in. */
export const [getRoot, setRoot] = createContext<{
	readonly side: SidebarSide;
	/** Whether only the icons show, so that a row needs its tooltip. */
	readonly icons: boolean;
}>();
