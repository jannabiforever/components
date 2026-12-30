// Writes src/lib/collapsible/RULES.md by running the rules, so the page shows what the code does.
// If the two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	collapsibleRules,
	nextCollapsible,
	type CollapsibleCause,
	type CollapsibleState
} from '../src/lib/collapsible/rules.js';

// A record, so a new cause does not compile until it is added here.
const causes: Record<CollapsibleCause, { who: string; when: string }> = {
	'user:press': {
		who: 'User',
		when: 'The trigger was clicked, tapped, or pressed with Enter, Space or a screen reader.'
	},
	'browser:reveal': {
		who: 'Browser',
		when: 'Find in page, or a link to an element inside, reached the closed content. Browsers without `hidden="until-found"` never do this.'
	}
};

const states = Object.keys(collapsibleRules) as CollapsibleState[];
const names = Object.keys(causes) as CollapsibleCause[];

const page = [
	'<!-- Written by tests/collapsible-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# Collapsible rules',
	'',
	'| State | Signal | Next state | Next state if disabled |',
	'| --- | --- | --- | --- |',
	...states.flatMap((state) =>
		names.map((cause) => {
			const next = (disabled: boolean) => nextCollapsible(state, cause, disabled) ?? 'ignored';
			return `| ${state} | \`${cause}\` | ${next(false)} | ${next(true)} |`;
		})
	),
	'',
	'## Who changes it',
	'',
	'| Who | Cause | When |',
	'| --- | --- | --- |',
	...names.map((cause) => `| ${causes[cause].who} | \`${cause}\` | ${causes[cause].when} |`),
	'| App | | It assigned `open`. This also works while disabled, and `onopenchange` does not run. |',
	'',
	'While it is disabled and closed, the browser does not search the content.',
	'',
	'## Left to the browser',
	'',
	'- If it closes while focus is inside it, the focus is lost. Pressing the trigger avoids this in browsers that focus a clicked button, which Safari does not.',
	''
].join('\n');

test('RULES.md matches the collapsible rules', () => {
	expect(page).toMatchSnapshot(['src', 'lib', 'collapsible', 'RULES.md']);
});
