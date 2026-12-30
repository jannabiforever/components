/** The rules of a questionnaire, without a browser. `rules/questionnaire.md` is written from them. */
import type { Direction } from '../direction/rules.js';
import type { Question, WrittenAnswer } from './questions.js';

export interface QuestionnaireRules {
	/** What Skip does with an answer that is already there. A kept one is shown, but not sent. */
	readonly skippedAnswer: 'clear' | 'keep';
	/**
	 * Where to go when the question on screen becomes disabled. If there is none on that side, it
	 * goes to the other.
	 */
	readonly activeDisabled: 'next' | 'previous';
}

export type QuestionStatus = 'unanswered' | 'answered' | 'skipped';

type Value = string | WrittenAnswer | readonly (string | WrittenAnswer)[];

/** `Reply` without the types of one question. */
export type AnyReply =
	| { readonly status: 'answered'; readonly value: Value; readonly kept?: undefined }
	| { readonly status: 'skipped'; readonly value?: undefined; readonly kept?: Value | undefined };

/** What the controls of a question show. */
export interface Filled {
	readonly choices: readonly string[];
	readonly text: string;
}

export type ReplySignal =
	/** Chooses a radio, or turns a checkbox on or off. */
	| { readonly type: 'choose'; readonly value: string }
	| { readonly type: 'write'; readonly text: string }
	| { readonly type: 'skip' };

/** Leaves out choices that are disabled or do not exist, which a saved answer can have. */
export function filled(question: Question, value: Value | undefined): Filled {
	const items = Array.isArray(value) ? value : value === undefined ? [] : [value];
	const written = items.find((item) => typeof item === 'object')?.text;
	if (question.type === 'text') {
		return { choices: [], text: typeof value === 'string' ? value : '' };
	}
	const choices = question.choices
		.filter((choice) => !choice.disabled && items.includes(choice.value))
		.map((choice) => choice.value);
	return {
		choices: question.type === 'single' ? choices.slice(0, 1) : choices,
		text: question.text ? (written ?? '') : ''
	};
}

export function valueOf(question: Question, { choices, text }: Filled): Value | undefined {
	const written = text.trim() !== '';
	if (question.type === 'text') return written ? text : undefined;
	const items = [...choices, ...(written ? [{ text }] : [])];
	return question.type === 'single' ? items[0] : items.length > 0 ? items : undefined;
}

/** The reply as it counts now. A required question is never skipped, whatever was saved. */
export function currentReply(
	question: Question,
	reply: AnyReply | undefined
): AnyReply | undefined {
	if (reply?.status === 'skipped') return question.required ? undefined : reply;
	const value = valueOf(question, filled(question, reply?.value));
	return value === undefined ? undefined : { status: 'answered', value };
}

export function nextReply(
	rules: QuestionnaireRules,
	question: Question,
	from: AnyReply | undefined,
	signal: ReplySignal
): AnyReply | undefined {
	const reply = currentReply(question, from);
	const before = filled(question, reply?.value ?? reply?.kept);
	if (signal.type === 'skip') {
		if (question.required) return reply;
		const kept = rules.skippedAnswer === 'keep' ? valueOf(question, before) : undefined;
		return kept === undefined ? { status: 'skipped' } : { status: 'skipped', kept };
	}

	const replaces =
		question.type === 'single' ||
		(question.type === 'multiple' && question.text?.choices === 'clear');
	let after: Filled;
	if (signal.type === 'write') {
		const clears = replaces && signal.text.trim() !== '';
		after = { choices: clears ? [] : before.choices, text: signal.text };
	} else {
		const { value } = signal;
		const choices =
			question.type === 'single'
				? [value]
				: before.choices.includes(value)
					? before.choices.filter((other) => other !== value)
					: [...before.choices, value];
		after = { choices, text: replaces ? '' : before.text };
	}
	const value = valueOf(question, after);
	return value === undefined ? undefined : { status: 'answered', value };
}

/** An enabled question, in order. */
export interface Step {
	readonly name: string;
	readonly status: QuestionStatus;
}

export type MoveSignal = 'previous' | 'next' | 'forward-if-done' | 'submit';

export type Move =
	| { readonly type: 'stay' }
	/** Shows a question, with focus on the question itself. */
	| { readonly type: 'go'; readonly to: string }
	/** Shows a question with its error, with focus on its first answer. */
	| { readonly type: 'reject'; readonly at: string }
	| { readonly type: 'submit' };

/** `submit` is checking every question. `next` checks only the one on screen. */
export function nextMove(steps: readonly Step[], active: string | undefined, signal: MoveSignal): Move {
	const at = steps.findIndex(({ name }) => name === active);
	const step = steps[at];
	const go = (to: Step | undefined): Move => (to ? { type: 'go', to: to.name } : { type: 'stay' });

	switch (signal) {
		case 'previous':
			return go(steps[at - 1]);
		case 'forward-if-done':
			return step && step.status !== 'unanswered' ? go(steps[at + 1]) : { type: 'stay' };
		case 'next':
			if (step?.status === 'unanswered') return { type: 'reject', at: step.name };
			return at === steps.length - 1 ? { type: 'submit' } : go(steps[at + 1]);
		case 'submit': {
			const open = steps.find(({ status }) => status === 'unanswered');
			return open ? { type: 'reject', at: open.name } : { type: 'submit' };
		}
	}
}

/** The question to show. `active` may be missing, unknown or disabled. */
export function visibleQuestion(
	rules: QuestionnaireRules,
	questions: readonly { readonly name: string; readonly disabled: boolean }[],
	active: string | undefined
): string | undefined {
	const at = questions.findIndex(({ name }) => name === active);
	const enabled = (question: { readonly disabled: boolean }) => !question.disabled;
	if (at === -1) return questions.find(enabled)?.name;
	const before = questions.slice(0, at).findLast(enabled);
	const after = questions.slice(at).find(enabled);
	if (questions[at]?.disabled && rules.activeDisabled === 'previous') return (before ?? after)?.name;
	return (after ?? before)?.name;
}

/** Where focus is when a key is pressed. `chosen` is a checked choice or an input with text. */
export type KeyPlace = 'radio' | 'checkbox' | 'text' | 'elsewhere';

export type KeyAction = 'none' | 'previous' | 'forward-if-done' | 'next' | 'shortcut' | 'swallow';

/** `Mod` is Control or Command. Any other modifier leaves the key to the browser. */
export function keyAction(
	key: 'Enter' | 'Mod+Enter' | 'ArrowLeft' | 'ArrowRight' | 'character',
	place: KeyPlace,
	chosen: boolean,
	direction: Direction
): KeyAction {
	switch (key) {
		case 'Mod+Enter':
			return 'next';
		case 'Enter':
			if (place === 'elsewhere') return 'none';
			// Left to the browser, it would submit the form from any question.
			return chosen ? 'next' : 'swallow';
		case 'character':
			return place === 'text' ? 'none' : 'shortcut';
		default:
			if (place === 'radio' || place === 'text') return 'none';
			return (key === 'ArrowLeft') === (direction === 'ltr') ? 'previous' : 'forward-if-done';
	}
}

export const shortcutKeys = {
	letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
	numbers: '123456789'
} as const;

export type QuestionnaireShortcuts = keyof typeof shortcutKeys;

/** Counts enabled choices only. The ones after Z or 9 have no key. */
export function shortcutOf(
	question: Question,
	shortcuts: QuestionnaireShortcuts,
	value: string
): string | undefined {
	const enabled = question.choices?.filter((choice) => !choice.disabled) ?? [];
	const at = enabled.findIndex((choice) => choice.value === value);
	return at === -1 ? undefined : shortcutKeys[shortcuts][at];
}
