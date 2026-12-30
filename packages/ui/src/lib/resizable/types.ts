import type * as Headless from '@jannabiforever/headless-ui/resizable';

export interface ResizableGroupProps extends Omit<
	Headless.ResizableGroupProps,
	'orientation' | 'step'
> {
	/** The way the panels are laid out: side by side, or one above the other. */
	orientation?: Headless.ResizableOrientation | undefined;
	/** How far an arrow key moves a handle. `5%` if left out. */
	step?: Headless.PanelSize | undefined;
}

export interface ResizablePanelProps extends Omit<
	Headless.ResizablePanelProps,
	'minSize' | 'belowMin'
> {
	/** A `%` is of the group. `0%` if left out. */
	minSize?: Headless.PanelSize | undefined;
	/** What a handle does past `minSize`: `stop`, or collapse the panel to a smaller size. */
	belowMin?: Headless.BelowMin | undefined;
}

export interface ResizableHandleProps extends Omit<Headless.ResizableHandleProps, 'children'> {
	/** Shows a grip on the line. */
	grip?: boolean | undefined;
}
