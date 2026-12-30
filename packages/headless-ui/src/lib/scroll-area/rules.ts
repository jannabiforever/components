/** When the bars are on screen. */
export type ScrollAreaBars = 'always' | 'auto' | 'hover' | 'scroll';

/** What can bring up a bar that is not there all the time. */
export type BarReason = 'pointer-inside' | 'pointer-on-bar' | 'scrolling' | 'dragging';

/**
 * Whether a bar shows, when the content fits and when it scrolls. With a list, any one reason in it
 * is enough.
 *
 * `scrolling` lasts until `scrollingEndsAfter` milliseconds without a scroll event.
 */
export const barRules = {
	always: { fits: true, scrolls: true },
	auto: { fits: false, scrolls: true },
	hover: { fits: false, scrolls: ['pointer-inside', 'scrolling', 'dragging'] },
	scroll: { fits: false, scrolls: ['pointer-on-bar', 'scrolling', 'dragging'] }
} as const satisfies Record<
	ScrollAreaBars,
	{ fits: boolean; scrolls: true | readonly BarReason[] }
>;

export const scrollingEndsAfter = 800;

export function showsBar(
	bars: ScrollAreaBars,
	scrolls: boolean,
	reasons: ReadonlySet<BarReason>
): boolean {
	if (!scrolls) return barRules[bars].fits;
	const needed: true | readonly BarReason[] = barRules[bars].scrolls;
	return needed === true || needed.some((reason) => reasons.has(reason));
}
