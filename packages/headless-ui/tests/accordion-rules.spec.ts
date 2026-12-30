// Writes src/lib/accordion/RULES.md by running the rules, so the page shows what the code does. If
// the two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	accordionChange,
	type AccordionCause,
	type AccordionKind,
	type AccordionState
} from '../src/lib/accordion/rules.js';

type Item = 'A' | 'B';

// These are records, so a new kind or cause does not compile until it is added here.
const kinds: { [Kind in AccordionKind]: { about: string; states: AccordionState<Item, Kind>[] } } = {
	single: { about: 'At most one item is open.', states: [undefined, 'A', 'B'] },
	singleRequired: { about: 'Exactly one item is always open.', states: ['A', 'B'] },
	multiple: { about: 'Any number of items can be open.', states: [[], ['A'], ['B'], ['A', 'B']] }
};

const causes: Record<AccordionCause, { who: string; when: string }> = {
	'user:press': {
		who: 'User',
		when: 'The trigger was clicked, tapped, or pressed with Enter, Space or a screen reader.'
	},
	'browser:reveal': {
		who: 'Browser',
		when: 'Find in page, or a link to an element inside, reached a closed item. Browsers without `hidden="until-found"` never do this.'
	}
};

const show = (open: AccordionState<Item, AccordionKind>) => [open ?? []].flat().join(', ') || 'none';

function kindRules<Kind extends AccordionKind>(kind: Kind) {
	return [
		`## ${kind}`,
		'',
		kinds[kind].about,
		'',
		'| Open | Signal on A | Open after |',
		'| --- | --- | --- |',
		...kinds[kind].states.flatMap((open: AccordionState<Item, Kind>) =>
			(Object.keys(causes) as AccordionCause[]).map((cause) => {
				const change = accordionChange<Item, Kind>(kind, open, 'A', cause);
				return `| ${show(open)} | \`${cause}\` | ${change ? show(change.open) : 'ignored'} |`;
			})
		),
		''
	];
}

const page = [
	'<!-- Written by tests/accordion-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# Accordion rules',
	'',
	'What a signal on item A does to the open items. B stands for any other item.',
	'',
	...(Object.keys(kinds) as AccordionKind[]).flatMap(kindRules),
	'## Who changes it',
	'',
	'| Who | Cause | When |',
	'| --- | --- | --- |',
	...Object.entries(causes).map(([cause, { who, when }]) => `| ${who} | \`${cause}\` | ${when} |`),
	'| App | | It assigned `value`. Any item can open or close, also a disabled one, and `onvaluechange` does not run. |',
	'',
	'A disabled item ignores every signal, and the browser does not search it while it is closed.',
	'',
	'## Left to the browser',
	'',
	'- Tab goes through every trigger. Arrow keys do nothing.',
	'- If an item closes while focus is inside it, the focus is lost. Pressing its trigger avoids this in browsers that focus a clicked button, which Safari does not.',
	''
].join('\n');

test('RULES.md matches the accordion rules', () => {
	expect(page).toMatchSnapshot(['src', 'lib', 'accordion', 'RULES.md']);
});
