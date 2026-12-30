import type {
	Answers,
	QuestionName,
	QuestionnaireRules,
	QuestionnaireShortcuts,
	Questions,
	Replies
} from '@jannabiforever/headless-ui/questionnaire';
import type { HTMLFormAttributes } from 'svelte/elements';

/** Every word that is not in the questions. */
export interface QuestionnaireLabels {
	/** `current` counts from 1. */
	progress: (current: number, total: number) => string;
	previous: string;
	skip: string;
	next: string;
	submit: string;
	/** Shown on a question that was skipped. */
	skipped: string;
	/** The error of a required question without an answer. */
	required: string;
	/** The error of any other question that is neither answered nor skipped. */
	unanswered: string;
}

export interface QuestionnaireProps<
	Qs extends Questions,
	Off extends QuestionName<Qs> = never
> extends Omit<HTMLFormAttributes, 'onsubmit' | 'children' | 'novalidate'> {
	/** From `defineQuestions`. */
	questions: Qs;
	/** Names of questions to leave out for now, such as `wantsData ? [] : ['database']`. */
	disabled?: readonly Off[] | undefined;
	/** The question on screen. Set it to go to another. */
	active?: QuestionName<Qs> | undefined;
	/** What was done with each question. Start with saved replies to go on from there. */
	replies?: Replies<Qs> | undefined;
	/** Runs only when every question is answered or skipped. */
	onsubmit?: ((event: SubmitEvent, answers: Answers<Qs, Off>) => void) | undefined;
	/** Keys that choose an answer, shown next to it. */
	shortcuts?: QuestionnaireShortcuts | undefined;
	/** Your own errors by question, such as from a server. They do not stop anyone. */
	errors?: { readonly [Name in QuestionName<Qs>]?: string | undefined } | undefined;
	/** What Skip does with an answer that is already there: `'clear'` (the default) or `'keep'`. */
	skippedAnswer?: QuestionnaireRules['skippedAnswer'] | undefined;
	/** Where to go when the question on screen becomes disabled: `'next'` (the default) or `'previous'`. */
	activeDisabled?: QuestionnaireRules['activeDisabled'] | undefined;
	labels?: Partial<QuestionnaireLabels> | undefined;
}
