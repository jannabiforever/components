// Writes src/lib/message-scroller/RULES.md from the rules that run. If the two differ, this test
// fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	contentRules,
	nextFollowMode,
	type ContentChange,
	type FollowCause,
	type FollowMode,
	type ScrollAction
} from '../src/lib/message-scroller/rules.js';

// Records, so a new cause, change or action does not compile until it is added here.
const causes: Record<FollowCause, { who: string; when: string }> = {
	'reader:moved-up': {
		who: 'Reader',
		when: 'Started to scroll up by wheel, touch or key, or the position moved up in any other way, such as by scrollbar or find in page. The smallest move counts.'
	},
	'reader:reached-end': {
		who: 'Reader',
		when: 'Scrolled down to within `scrollEdgeThreshold` of the end.'
	},
	'app:scrolled-to-end': { who: 'App', when: '`scrollToEnd()`, or a press on the end button.' },
	'app:jumped': {
		who: 'App',
		when: '`scrollToMessage()`, `scrollToStart()`, or a press on the start button.'
	},
	'scroller:placed-at-end': {
		who: 'Scroller',
		when: 'The list opened, a new turn was shown, or `autoScroll` changed, with the end in view.'
	},
	'scroller:placed-above-end': {
		who: 'Scroller',
		when: 'The same, with more below. For example, a new turn came with a long reply.'
	}
};

const changes: Record<ContentChange, string> = {
	'new-turn': 'An item with `anchor` was added after every known item.',
	resize: 'Anything else: a reply grew, older messages loaded, the viewport changed size.'
};

const actions: Record<ScrollAction, string> = {
	'show-turn':
		'The new turn moves near the top, below `scrollPreviousItemPeek` of the item before it. Empty room is added below, and shrinks as the reply fills it.',
	'keep-place': 'The first item in view stays where it is on the screen.',
	'go-to-end': 'It scrolls to the end.'
};

const page = [
	'<!-- Written by tests/message-scroller-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# Message scroller rules',
	'',
	'It is either `free` or `following`. The last cause decides, whatever the mode was before.',
	'',
	'| Who | Cause | With `autoScroll` | Without | When |',
	'| --- | --- | --- | --- | --- |',
	...(Object.keys(causes) as FollowCause[]).map(
		(cause) =>
			`| ${causes[cause].who} | \`${cause}\` | ${nextFollowMode(cause, true)} | ${nextFollowMode(cause, false)} | ${causes[cause].when} |`
	),
	'',
	'## When the content changes',
	'',
	'| Mode | Change | Action |',
	'| --- | --- | --- |',
	...(Object.keys(contentRules) as FollowMode[]).flatMap((mode) =>
		(Object.keys(changes) as ContentChange[]).map(
			(change) => `| ${mode} | ${change} | ${contentRules[mode][change]} |`
		)
	),
	'',
	...Object.entries({ ...changes, ...actions }).map(([name, text]) => `- \`${name}\`: ${text}`),
	'',
	'With `prepend: \'browser\'`, `keep-place` does nothing, and CSS scroll anchoring does what it can.',
	'',
	'If no known item is left, the list opens again at `defaultScrollPosition`.',
	'',
	'## Limits',
	'',
	'- `keep-place` holds the top of an item. If an image loads inside the item being read, the text below the image moves.',
	'- While a finger is still scrolling on iOS, holding the place can stop the momentum.',
	''
].join('\n');

test('RULES.md matches the message scroller rules', () => {
	expect(page).toMatchSnapshot(['src', 'lib', 'message-scroller', 'RULES.md']);
});
