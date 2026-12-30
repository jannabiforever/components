import type { HTMLAttributes } from 'svelte/elements';

/** A skeleton is always hidden from assistive technology, so nothing that speaks or takes focus fits on it. */
type NotForHidden = 'children' | 'role' | 'tabindex' | 'aria-hidden' | 'aria-label' | 'aria-labelledby';

/**
 * It has no height of its own: set one with `style` or `class`.
 * Announce the loading on the region around it, with `aria-busy` and a status message.
 */
export interface SkeletonProps extends Omit<HTMLAttributes<HTMLSpanElement>, NotForHidden> {}
