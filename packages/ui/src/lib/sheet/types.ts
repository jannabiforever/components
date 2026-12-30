import type { SheetContentProps as HeadlessContentProps } from '@jannabiforever/headless-ui/sheet';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type SheetContentProps<Data, Result> = Omit<
	HeadlessContentProps<Data, Result>,
	'side' | 'outsideClick'
> & {
	/** The edge of the screen it is attached to. `right` by default. */
	side?: HeadlessContentProps<Data, Result>['side'] | undefined;
	/** What a click outside it does. `close` by default. */
	outsideClick?: HeadlessContentProps<Data, Result>['outsideClick'] | undefined;
	/** Adds a close button in the corner. This is what a screen reader calls it. */
	closeLabel?: string | undefined;
};

export type SheetSectionProps = HTMLAttributes<HTMLDivElement> & { children: Snippet };
