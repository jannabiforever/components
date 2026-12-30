import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { BelowMin, PanelSize, ResizableOrientation } from './rules.js';

export interface ResizableGroupProps extends HTMLAttributes<HTMLDivElement> {
	/** The way the panels are laid out: side by side, or one above the other. */
	orientation: ResizableOrientation;
	/** How far an arrow key moves a handle. A `%` is of the group. */
	step: PanelSize;
	/** Panels with a handle between them. Both must be direct children in the DOM. */
	children: Snippet;
}

/** What to keep if the layout should come back later. Spread it on the panel to restore it. */
export type PanelLayout = {
	/** The size while open, in the unit of `defaultSize`. */
	readonly size: PanelSize;
	readonly collapsed: boolean;
};

export interface ResizablePanelProps extends HTMLAttributes<HTMLDivElement> {
	/**
	 * The size to start with, and to go back to on a double click on a handle. The unit also decides
	 * what happens when the group changes size: a `px` panel keeps its pixels, and `%` panels share
	 * the rest in proportion.
	 */
	defaultSize: PanelSize;
	/** The size while open. Set it to resize the panel, or bind it to follow along. */
	size?: PanelSize | undefined;
	/** Set it to collapse or open the panel. Does nothing if `belowMin` is `stop`. */
	collapsed?: boolean | undefined;
	/** A `%` is of the group. */
	minSize: PanelSize;
	/** A `%` is of the group. */
	maxSize?: PanelSize | undefined;
	/** What a handle does past `minSize`: stop, or collapse the panel to a smaller size. */
	belowMin: BelowMin;
	/** Runs each time a person changes the panel, so many times during a drag. */
	onsizechange?: ((layout: PanelLayout) => void) | undefined;
	/** Runs once when a person has finished, on release or after a key. Save the layout here. */
	onsizecommit?: ((layout: PanelLayout) => void) | undefined;
}

export interface ResizableHandleProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	| 'role'
	| 'tabindex'
	| 'aria-label'
	| 'aria-labelledby'
	| 'aria-orientation'
	| 'aria-controls'
	| 'aria-valuenow'
	| 'aria-valuemin'
	| 'aria-valuemax'
> {
	/** The name read by assistive technology. Best is the name of the panel before the handle. */
	label: string;
}
