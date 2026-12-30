// Writes rules/questionnaire.md by running the rules, so the page shows what the code does. If the
// two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	filled,
	keyAction,
	nextMove,
	nextReply,
	visibleQuestion,
	type AnyReply,
	type KeyAction,
	type KeyPlace,
	type Move,
	type MoveSignal,
	type QuestionnaireRules,
	type QuestionStatus,
	type ReplySignal
} from '../src/lib/questionnaire/rules.js';
import type { Question } from '../src/lib/questionnaire/questions.js';

const row = (cells: readonly unknown[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly unknown[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
const names = <Key extends string>(record: Record<Key, unknown>) => Object.keys(record) as Key[];

const choices = [
	{ value: 'a', label: 'A' },
	{ value: 'b', label: 'B' }
] as const;
const text = { label: 'Other' };
const base = { name: 'q', title: 'Q' };
const questions: Record<string, Question> = {
	single: { ...base, type: 'single', choices, text },
	"multiple, `text.choices: 'keep'`": {
		...base,
		type: 'multiple',
		choices,
		text: { ...text, choices: 'keep' }
	},
	"multiple, `text.choices: 'clear'`": {
		...base,
		type: 'multiple',
		choices,
		text: { ...text, choices: 'clear' }
	}
};
// These are records, so a new choice, state or signal does not compile until it is here.
const skippedAnswers: Record<QuestionnaireRules['skippedAnswer'], ''> = { clear: '', keep: '' };
const activeDisabled: Record<QuestionnaireRules['activeDisabled'], ''> = { next: '', previous: '' };
const statuses: Record<QuestionStatus, string> = {
	unanswered: 'Nothing was chosen or written, or only spaces.',
	answered: 'There is a choice that is not disabled, or text.',
	skipped: 'A person pressed Skip. Only for a question that is not required.'
};
const signals: Record<MoveSignal, string> = {
	previous: 'Previous, or the arrow key back',
	next: 'Next, Enter on an answer, or Control or Command and Enter',
	'forward-if-done': 'The arrow key forward, or after Skip',
	submit: 'The form is submitted'
};
const actions: Record<KeyAction, string> = {
	none: 'the browser decides',
	swallow: 'nothing',
	previous: '`previous`',
	next: '`next`',
	'forward-if-done': '`forward-if-done`',
	shortcut: 'chooses that answer, and stays'
};
const places: Record<KeyPlace, string> = {
	radio: 'a radio',
	checkbox: 'a checkbox',
	text: 'a text input',
	elsewhere: 'a button or the question'
};

const rules: QuestionnaireRules = { skippedAnswer: 'clear', activeDisabled: 'next' };

function showReply(question: Question, reply: AnyReply | undefined) {
	const { choices, text } = filled(question, reply?.value ?? reply?.kept);
	const parts = [...choices, ...(text ? [`"${text}"`] : [])].join(' + ');
	if (!reply) return 'unanswered';
	if (reply.status === 'answered') return `answered: ${parts}`;
	return parts ? `skipped, still showing ${parts}` : 'skipped';
}

function showMove(move: Move) {
	switch (move.type) {
		case 'stay':
			return 'stays';
		case 'go':
			return `goes to ${move.to}`;
		case 'reject':
			return `shows the error of ${move.at}`;
		case 'submit':
			return 'submits';
	}
}

test('rules/questionnaire.md matches the code', () => {
	const chooseB: ReplySignal = { type: 'choose', value: 'b' };
	const write: ReplySignal = { type: 'write', text: 'mine' };
	const skip: ReplySignal = { type: 'skip' };
	const answered = (value: 'a' | 'b'): AnyReply => ({ status: 'answered', value: [value] });

	const replyRows = Object.entries(questions).flatMap(([kind, question]) => {
		const froms: (AnyReply | undefined)[] = [
			undefined,
			answered('a'),
			answered('b'),
			{ status: 'answered', value: [{ text: 'mine' }] },
			{ status: 'skipped' }
		];
		return froms.map((from) => [
			kind,
			showReply(question, from),
			showReply(question, nextReply(rules, question, from, chooseB)),
			showReply(question, nextReply(rules, question, from, write)),
			showReply(question, nextReply(rules, question, from, { type: 'write', text: '' }))
		]);
	});

	const single = questions['single']!;
	const skipRows = names(skippedAnswers).map((skippedAnswer) => {
		const how = { ...rules, skippedAnswer };
		const skipped = nextReply(how, single, answered('a'), skip);
		return [
			`\`${skippedAnswer}\``,
			showReply(single, skipped),
			showReply(single, nextReply(how, single, skipped, { type: 'choose', value: 'a' })),
			showReply(single, nextReply(how, { ...single, required: true }, answered('a'), skip))
		];
	});

	const moveRows = [1, 2, 3].flatMap((at) =>
		names(statuses).map((status) => [
			at,
			status,
			...names(signals).map((signal) =>
				showMove(
					nextMove(
						[1, 2, 3].map((n) => ({
							name: String(n),
							// Only 1 is open when it is not the one on screen.
							status: n === at ? status : n === 1 ? 'unanswered' : 'answered'
						})),
						String(at),
						signal
					)
				)
			)
		])
	);

	const keyRows = names(places).flatMap((place) =>
		(place === 'elsewhere' ? [false] : [true, false]).map((chosen) => [
			`${places[place]}${place === 'elsewhere' ? '' : chosen ? (place === 'text' ? ' with text' : ', chosen') : place === 'text' ? ', empty' : ', not chosen'}`,
			...(['Enter', 'Mod+Enter', 'ArrowLeft', 'ArrowRight', 'character'] as const).map(
				(key) => actions[keyAction(key, place, chosen, 'ltr')]
			)
		])
	);

	const disabledRows = names(activeDisabled).map((rule) => {
		const goes = (disabled: readonly string[], active: string) =>
			visibleQuestion(
				{ ...rules, activeDisabled: rule },
				['1', '2', '3'].map((name) => ({ name, disabled: disabled.includes(name) })),
				active
			) ?? 'none';
		return [
			`\`${rule}\``,
			goes(['2'], '2'),
			goes(['1'], '1'),
			goes(['3'], '3'),
			goes(['1', '2', '3'], '2')
		];
	});

	const page = [
		'<!-- Written by tests/questionnaire.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Questionnaire',
		'',
		'The code is in `src/lib/questionnaire`.',
		'',
		'## Status of a question',
		'',
		table(['Status', 'When'], names(statuses).map((status) => [status, statuses[status]])),
		'',
		'What an answer does. The choices are a and b, and "mine" is written text.',
		'',
		table(['Question', 'Before', 'Chooses b', 'Writes "mine"', 'Empties the text'], replyRows),
		'',
		'Choosing or writing always answers a skipped question. There is no choice for this.',
		'',
		'## Skip',
		'',
		'On a single question that is answered with a:',
		'',
		table(
			['`skippedAnswer`', 'After Skip', 'Then chooses a', 'Skip on a required question'],
			skipRows
		),
		'',
		'A skipped answer is never sent, also when it still shows.',
		'',
		'## Moving',
		'',
		'With three questions. Question 1 is unanswered while another one is on screen, and the rest are answered.',
		'',
		table(['On screen', 'Its status', ...names(signals).map((name) => `\`${name}\``)], moveRows),
		'',
		table(['Signal', 'From'], names(signals).map((name) => [`\`${name}\``, signals[name]])),
		'',
		'After moving, focus is on the question. With an error, it is on the first answer that is not disabled.',
		'',
		'## Keys',
		'',
		'In left-to-right text. In right-to-left text the two arrow keys swap.',
		'',
		table(
			['Focus on', 'Enter', 'Control or Command + Enter', 'Left', 'Right', 'Shortcut'],
			keyRows
		),
		'',
		'Every other key, and every other modifier, is left to the browser.',
		'',
		'## Disabled questions',
		'',
		'A disabled question is not counted, checked or sent. If it is the one on screen, of three:',
		'',
		table(
			['`activeDisabled`', '2 is disabled', '1 is disabled', '3 is disabled', 'All are disabled'],
			disabledRows
		),
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'questionnaire.md']);
});
