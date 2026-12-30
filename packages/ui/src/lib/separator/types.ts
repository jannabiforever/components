import type { HTMLAttributes } from 'svelte/elements';

export type SeparatorOrientation = 'horizontal' | 'vertical';

/**
 * `decorative` and `orientation` decide the role, so the props that would override it are left out.
 * That includes names: a name on a decorative line makes browsers announce it again.
 */
type SetByProps = 'children' | 'role' | 'aria-hidden' | 'aria-orientation' | 'aria-label' | 'aria-labelledby';

/** A separator with focus or a value is a different thing: a handle that resizes two panes. */
type OnlyForHandles = 'tabindex' | 'aria-valuenow' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuetext';

export interface SeparatorProps extends Omit<HTMLAttributes<HTMLHRElement>, SetByProps | OnlyForHandles> {
	/** The direction of the line. A vertical one takes its height from the flex or grid row it is in. */
	orientation?: SeparatorOrientation | undefined;
	/**
	 * By default the line is a real boundary, as `<hr>` is, and assistive technology can announce it.
	 * Set this when it only adds to a structure that headings, lists or landmarks already give.
	 */
	decorative?: boolean | undefined;
}
