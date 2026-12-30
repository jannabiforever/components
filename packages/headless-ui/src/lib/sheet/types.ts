import type { Snippet } from 'svelte';
import type { DialogAttributes, DialogHandle } from '../dialog/dialog.svelte.js';
import type { CloseOrStay } from '../dialog/outside.js';
import type { Side } from '../anchored/place.js';

export type SheetContentProps<Data, Result> = DialogAttributes & {
	/** From `Dialog.use()`. A `Dialog.Content` or `Drawer.Content` could show the same one. */
	of: DialogHandle<Data, Result>;
	/** The edge of the screen it is attached to. The same edge in right-to-left text. */
	side: Side;
	/** What a click outside it does. There is no default, so the choice is visible. */
	outsideClick: CloseOrStay;
	children: Snippet<[data: Data, close: (result: Result) => void]>;
};
