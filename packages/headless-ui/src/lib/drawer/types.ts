import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { DialogAttributes, DialogHandle } from '../dialog/dialog.svelte.js';
import type { CloseOrStay } from '../dialog/outside.js';
import type { Side } from '../anchored/place.js';
import type { SnapPoint } from './gesture.js';

/** From smallest to largest. */
export type SnapPoints = readonly [SnapPoint, ...SnapPoint[]];

export type DrawerContentProps<Data, Result, Points extends SnapPoints> = DialogAttributes & {
	/** From `Dialog.use()`. A `Dialog.Content` could show the same one. */
	of: DialogHandle<Data, Result>;
	/** The edge of the screen it is attached to. */
	side: Side;
	/** What swiping it off the screen does. */
	swipe: CloseOrStay;
	/** What a click outside it does. */
	outsideClick: CloseOrStay;
	/** Where it can rest, from smallest to largest. Without this it always shows in full. */
	snapPoints?: Points | undefined;
	/** Where it rests now. Closing clears it, and `undefined` means the first snap point. */
	snap?: Points[number] | undefined;
	children: Snippet<[data: Data, close: (result: Result) => void]>;
};

export type DrawerHandleProps = Omit<HTMLButtonAttributes, 'aria-label' | 'type' | 'onclick'> & {
	/** What a click does, for screen readers, such as "Resize" or "Close". */
	label: string;
};
