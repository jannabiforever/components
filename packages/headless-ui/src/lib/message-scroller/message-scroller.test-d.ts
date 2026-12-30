// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { useMessageScroller } from './message-scroller.svelte.js';
import { contentRules, followRules, type ContentRules, type FollowRules } from './rules.js';

export function wrong() {
	// @ts-expect-error the app has to say whether it follows
	useMessageScroller({ label: 'Messages' });
	// @ts-expect-error a scrolling area needs a name
	useMessageScroller({ autoScroll: true });

	const chat = useMessageScroller<`m-${number}`>({ label: 'Messages', autoScroll: true });
	chat.item('m-1', { anchor: true });
	// @ts-expect-error not an id of this list
	chat.item('1');
	// @ts-expect-error not an id of this list
	chat.scrollToMessage('1');
	chat.visibleMessageIds satisfies readonly `m-${number}`[];
	chat.currentAnchorId satisfies `m-${number}` | null;
	// @ts-expect-error it can be above the first turn
	chat.currentAnchorId satisfies `m-${number}`;
	// @ts-expect-error `auto` would leave it to the page's CSS
	chat.scrollToEnd({ behavior: 'auto' });
	// @ts-expect-error scrolling decides this
	chat.following = true;
}

export const wrongFollowRules: FollowRules = {
	...followRules,
	// @ts-expect-error scrolling up must always stop following
	'reader:moved-up': 'following'
};

export const wrongContentRules: ContentRules = {
	...contentRules,
	// @ts-expect-error new content must not move a reader who scrolled away
	free: { 'new-turn': 'show-turn', resize: 'go-to-end' }
};
