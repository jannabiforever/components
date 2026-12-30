import type {
	DrawerContentProps as HeadlessContentProps,
	SnapPoints
} from '@jannabiforever/headless-ui/drawer';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

type Choices = 'side' | 'swipe' | 'outsideClick';

export type DrawerContentProps<Data, Result, Points extends SnapPoints> = Omit<
	HeadlessContentProps<Data, Result, Points>,
	Choices
> & {
	/** The edge of the screen it is attached to. `bottom` by default. */
	side?: HeadlessContentProps<Data, Result, Points>['side'] | undefined;
	/** What swiping it off the screen does. `close` by default. */
	swipe?: HeadlessContentProps<Data, Result, Points>['swipe'] | undefined;
	/** What a click outside it does. `close` by default. */
	outsideClick?: HeadlessContentProps<Data, Result, Points>['outsideClick'] | undefined;
	/**
	 * Adds a handle, which a mouse needs for dragging. This is what a screen reader calls it. Say what
	 * a click does: it goes to the next snap point, or closes a drawer that has only one.
	 */
	handleLabel?: string | undefined;
};

export type DrawerSectionProps = HTMLAttributes<HTMLDivElement> & { children: Snippet };
