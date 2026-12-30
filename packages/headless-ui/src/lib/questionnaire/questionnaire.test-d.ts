// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import {
	defineQuestions,
	type Answers,
	type QuestionName,
	type Replies,
	type WrittenAnswer
} from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

const questions = defineQuestions([
	{
		name: 'runtime',
		type: 'single',
		title: 'Runtime?',
		required: true,
		choices: [
			{ value: 'node', label: 'Node' },
			{ value: 'bun', label: 'Bun' }
		]
	},
	{
		name: 'database',
		type: 'single',
		title: 'Database?',
		required: true,
		choices: [{ value: 'postgres', label: 'Postgres' }],
		text: { label: 'Another database' }
	},
	{
		name: 'tools',
		type: 'multiple',
		title: 'Tools?',
		choices: [{ value: 'lint', label: 'Linter' }],
		text: { label: 'Another tool', choices: 'keep' }
	},
	{ name: 'notes', type: 'text', title: 'Notes?', text: { label: 'Notes' } }
]);
type Qs = typeof questions;

expectTrue<Equal<QuestionName<Qs>, 'runtime' | 'database' | 'tools' | 'notes'>>();
type All = Answers<Qs>;
expectTrue<Equal<All['runtime'], 'node' | 'bun'>>();
expectTrue<Equal<All['database'], 'postgres' | WrittenAnswer>>();
expectTrue<Equal<All['tools'], readonly ('lint' | WrittenAnswer)[] | undefined>>();
expectTrue<Equal<All['notes'], string | undefined>>();
({ runtime: 'node', database: { text: 'SQLite' }, tools: ['lint', { text: 'x' }] }) satisfies All;

// @ts-expect-error a required answer is always there
({ database: 'postgres' }) satisfies All;
// Unless its question can be disabled.
({ runtime: 'bun' }) satisfies Answers<Qs, 'database'>;

({
	runtime: { status: 'answered', value: 'node' },
	notes: { status: 'skipped' },
	tools: { status: 'skipped', kept: ['lint'] }
}) satisfies Replies<Qs>;
// @ts-expect-error a required question cannot be skipped
({ runtime: { status: 'skipped' } }) satisfies Replies<Qs>;
// @ts-expect-error not a choice
({ runtime: { status: 'answered', value: 'deno' } }) satisfies Replies<Qs>;
// @ts-expect-error this question has no text answer
({ runtime: { status: 'answered', value: { text: 'deno' } } }) satisfies Replies<Qs>;
// @ts-expect-error not a question
({ colour: { status: 'skipped' } }) satisfies Replies<Qs>;

const choices = [{ value: 'a', label: 'A' }] as const;
const text = { label: 'Other' };

// @ts-expect-error no questions
defineQuestions([]);
// @ts-expect-error no choices
defineQuestions([{ name: 'a', type: 'single', title: 'A', choices: [] }]);
// @ts-expect-error a text question has no choices
defineQuestions([{ name: 'a', type: 'text', title: 'A', choices, text }]);
// @ts-expect-error it has to say whether text replaces the choices
defineQuestions([{ name: 'a', type: 'multiple', title: 'A', choices, text }]);
defineQuestions([
	// @ts-expect-error two questions have the same name
	{ name: 'a', type: 'single', title: 'A', choices },
	// @ts-expect-error two questions have the same name
	{ name: 'a', type: 'text', title: 'B', text }
]);
const twice = [
	{ value: 'a', label: 'A' },
	{ value: 'a', label: 'B' }
] as const;
// @ts-expect-error two choices have the same value
defineQuestions([{ name: 'a', type: 'single', title: 'A', choices: twice }]);
