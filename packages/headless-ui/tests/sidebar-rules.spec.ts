// Writes src/lib/sidebar/RULES.md by running the rules, so the page shows what the code does.
// If the two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	nextSidebar,
	sidebarRules,
	type SidebarCause,
	type SidebarState,
	type SidebarView
} from '../src/lib/sidebar/rules.js';

// Records, so a new cause or view does not compile until it is added here.
const causes: Record<SidebarCause, string> = {
	'user:trigger': 'A trigger was clicked, tapped, or pressed with Enter, Space or a screen reader.',
	'user:rail': 'The strip along the edge was clicked.',
	'user:shortcut': 'The shortcut was pressed. Ignored in rich text, and under another dialog.',
	'user:dismiss':
		'Escape, a click outside, a close button in the sheet, or another part of the app closed the sheet as a dialog.',
	'user:follow': 'A link in the sheet was followed in this tab, and `follow` is `close`.',
	'browser:widen': 'The window became wider than `narrow` allows: resized, zoomed or turned.',
	'browser:narrow': 'The window became narrow.',
	'app:toggle': '`toggle()` was called.',
	'app:show': '`show()` was called.',
	'app:hide': '`hide()` was called.'
};
const states: Record<SidebarView, readonly SidebarState[]> = {
	expanded: [{ screen: 'wide', view: 'expanded' }],
	collapsed: [{ screen: 'wide', view: 'collapsed' }],
	open: [
		{ screen: 'narrow', view: 'open', wide: 'expanded' },
		{ screen: 'narrow', view: 'open', wide: 'collapsed' }
	],
	closed: [
		{ screen: 'narrow', view: 'closed', wide: 'expanded' },
		{ screen: 'narrow', view: 'closed', wide: 'collapsed' }
	]
};

const views = Object.keys(sidebarRules) as SidebarView[];
const names = Object.keys(causes) as SidebarCause[];

function cell(view: SidebarView, cause: SidebarCause) {
	const results = new Set(
		states[view].map((state) => nextSidebar(state, cause)?.view ?? 'ignored')
	);
	// The only thing that depends on more than the view is going back to a wide screen.
	return results.size === 1 ? [...results][0] : 'as it was when last wide';
}

const page = [
	'<!-- Written by tests/sidebar-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# Sidebar rules',
	'',
	'On a wide screen it is `expanded` or `collapsed`. On a narrow screen it is a sheet, `open` or `closed`.',
	'',
	`| Signal | ${views.join(' | ')} |`,
	`| --- |${' --- |'.repeat(views.length)}`,
	...names.map(
		(cause) => `| \`${cause}\` | ${views.map((view) => cell(view, cause)).join(' | ')} |`
	),
	'',
	'`onstatechange` runs for `user:` and `browser:` signals that are not ignored, and not for `app:` ones.',
	'',
	'| Signal | When |',
	'| --- | --- |',
	...names.map((cause) => `| \`${cause}\` | ${causes[cause]} |`),
	'',
	'## Left to the browser',
	'',
	'- If it collapses to `offcanvas` while focus is inside it, the focus is lost. That can happen with the shortcut.',
	''
].join('\n');

test('RULES.md matches the sidebar rules', () => {
	expect(page).toMatchSnapshot(['src', 'lib', 'sidebar', 'RULES.md']);
});

test('no signal makes a narrow screen forget the wide view', () => {
	for (const state of [...states.open, ...states.closed]) {
		for (const cause of names) {
			const next = nextSidebar(state, cause);
			if (!next || state.screen === 'wide') continue;
			expect(next.screen === 'wide' ? next.view : next.wide).toBe(state.wide);
		}
	}
});
