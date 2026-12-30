/** A fixed answer. */
export interface QuestionChoice {
	/** What is sent with the form. */
	readonly value: string;
	readonly label: string;
	readonly description?: string | undefined;
	/** Cannot be chosen, has no shortcut, and does not count if it was chosen before. */
	readonly disabled?: boolean | undefined;
}

/** An answer in the person's own words. */
export interface QuestionText {
	/** The name of the input. A placeholder is not a name. */
	readonly label: string;
	readonly placeholder?: string | undefined;
}

interface QuestionBase {
	/** Also the name in the form's data. */
	readonly name: string;
	readonly title: string;
	readonly description?: string | undefined;
	/** It has to be answered. Any other question can be skipped. */
	readonly required?: boolean | undefined;
}

/** One answer. Writing clears the choice, and choosing clears the text. */
export interface SingleQuestion extends QuestionBase {
	readonly type: 'single';
	readonly choices: readonly [QuestionChoice, ...QuestionChoice[]];
	/** Adds an input for any other answer. */
	readonly text?: QuestionText | undefined;
}

/** Any number of answers. */
export interface MultipleQuestion extends QuestionBase {
	readonly type: 'multiple';
	readonly choices: readonly [QuestionChoice, ...QuestionChoice[]];
	readonly text?: (QuestionText & MultipleTextRule) | undefined;
}

export interface MultipleTextRule {
	/** `'keep'`: the text is one more answer. `'clear'`: text and choices replace each other. */
	readonly choices: 'keep' | 'clear';
}

/** Only text. */
export interface TextQuestion extends QuestionBase {
	readonly type: 'text';
	readonly text: QuestionText;
	readonly choices?: never;
}

export type Question = SingleQuestion | MultipleQuestion | TextQuestion;
export type Questions = readonly [Question, ...Question[]];

type Repeated<Keys extends readonly unknown[], Seen = never> = Keys extends readonly [
	infer Key,
	...infer Rest
]
	? Key extends Seen
		? Key
		: Repeated<Rest, Seen | Key>
	: never;
type Names<Qs extends readonly unknown[]> = {
	[At in keyof Qs]: Qs[At] extends { readonly name: infer Name } ? Name : never;
};
type Values<Choices extends readonly unknown[]> = {
	[At in keyof Choices]: Choices[At] extends { readonly value: infer Value } ? Value : never;
};

/** Asks for a property that says what is there twice, so that it does not compile. */
type NoRepeats<Qs extends Questions> = {
	readonly [At in keyof Qs]: (Qs[At] extends { readonly name: infer Name extends Repeated<Names<Qs>> }
		? { readonly repeatedName: Name }
		: unknown) &
		(Qs[At] extends { readonly choices: infer Choices extends readonly unknown[] }
			? [Repeated<Values<Choices>>] extends [never]
				? unknown
				: { readonly repeatedValue: Repeated<Values<Choices>> }
			: unknown);
};

/** Returns the same questions, with every name and value in their type. */
export function defineQuestions<const Qs extends Questions>(questions: Qs & NoRepeats<Qs>): Qs {
	return questions;
}

export type QuestionName<Qs extends Questions> = Qs[number]['name'];

export interface WrittenAnswer {
	readonly text: string;
}

type AnswerItem<Q> =
	| (Q extends { readonly choices: readonly { readonly value: infer Value }[] } ? Value : never)
	| (Q extends { readonly text: QuestionText } ? WrittenAnswer : never);

/**
 * `'node'` or `{ text: 'my own' }` for a single question, a list of those for a multiple one, and a
 * string for a text question.
 */
export type Answer<Q extends Question> = Q extends { readonly type: 'text' }
	? string
	: Q extends { readonly type: 'multiple' }
		? readonly AnswerItem<Q>[]
		: AnswerItem<Q>;

/** What a person did with a question. There is none while it is unanswered. */
export type Reply<Q extends Question> =
	| { readonly status: 'answered'; readonly value: Answer<Q>; readonly kept?: undefined }
	| (Q extends { readonly required: true }
			? never
			: {
					readonly status: 'skipped';
					readonly value?: undefined;
					/** The answer from before the skip, if `skippedAnswer` is `'keep'`. It is not sent. */
					readonly kept?: Answer<Q> | undefined;
				});

export type Replies<Qs extends Questions> = {
	readonly [Q in Qs[number] as Q['name']]?: Reply<Q> | undefined;
};

/**
 * What is sent. A skipped or disabled question has no answer, so only a required question that
 * `Off`, the names that can be disabled, leaves out is certain to have one.
 */
export type Answers<Qs extends Questions, Off extends QuestionName<Qs> = never> = {
	readonly [Q in Qs[number] as Q extends { readonly required: true }
		? Q['name'] extends Off
			? never
			: Q['name']
		: never]: Answer<Q>;
} & {
	readonly [Q in Qs[number] as Q extends { readonly required: true }
		? Q['name'] extends Off
			? Q['name']
			: never
		: Q['name']]?: Answer<Q>;
};
