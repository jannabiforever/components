/**
 * The rules of a message scroller: when it follows new content, and what a change does to the
 * scroll position. These tables are what runs. RULES.md in this folder is written from them.
 */

/** `following` stays at the end as content grows. `free` keeps what the reader sees in place. */
export type FollowMode = 'free' | 'following';

/** What can change the mode. The part before the colon is who did it. */
export type FollowCause =
	| 'reader:moved-up'
	| 'reader:reached-end'
	| 'app:scrolled-to-end'
	| 'app:jumped'
	/** The list opened, a new turn came in or an option changed, and that left the end in view. */
	| 'scroller:placed-at-end'
	| 'scroller:placed-above-end';

export type FollowRules = {
	'reader:moved-up': 'free';
	'reader:reached-end': 'following';
	'app:scrolled-to-end': 'following';
	'app:jumped': 'free';
	'scroller:placed-at-end': 'following';
	'scroller:placed-above-end': 'free';
};

/** The mode after each cause while `autoScroll` is on. */
export const followRules: FollowRules = {
	'reader:moved-up': 'free',
	'reader:reached-end': 'following',
	'app:scrolled-to-end': 'following',
	'app:jumped': 'free',
	'scroller:placed-at-end': 'following',
	'scroller:placed-above-end': 'free'
};

/** Without `autoScroll` it never follows. */
export function nextFollowMode(cause: FollowCause, autoScroll: boolean): FollowMode {
	return autoScroll ? followRules[cause] : 'free';
}

/** `new-turn` is a new item with `anchor` after the known ones. `resize` is any other change. */
export type ContentChange = 'new-turn' | 'resize';

export type ScrollAction = 'show-turn' | 'keep-place' | 'go-to-end';

export type ContentRules = {
	free: { 'new-turn': 'show-turn'; resize: 'keep-place' };
	following: { 'new-turn': 'show-turn'; resize: 'go-to-end' };
};

/** What happens to the scroll position when the content or the viewport changes. */
export const contentRules: ContentRules = {
	free: { 'new-turn': 'show-turn', resize: 'keep-place' },
	following: { 'new-turn': 'show-turn', resize: 'go-to-end' }
};
