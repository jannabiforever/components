import { tick, untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLFieldsetAttributes, HTMLInputAttributes } from 'svelte/elements';
import { on } from 'svelte/events';
import type { Answers, Question, QuestionName, Questions, Replies } from './questions.js';
import {
	currentReply,
	filled,
	keyAction,
	nextMove,
	nextReply,
	shortcutOf,
	valueOf,
	visibleQuestion,
	type AnyReply,
	type KeyPlace,
	type Move,
	type MoveSignal,
	type QuestionnaireRules,
	type QuestionnaireShortcuts,
	type QuestionStatus,
	type ReplySignal
} from './rules.js';

export interface QuestionnaireOptions<
	Qs extends Questions,
	Off extends QuestionName<Qs> = never
> extends QuestionnaireRules {
	/** From the component's `$props.id()`. */
	readonly uid: string;
	readonly questions: Qs;
	/** Questions that are left out now, as if they were not there. */
	readonly disabled: readonly Off[];
	/** The question to show. The first one if it is missing. */
	readonly active: QuestionName<Qs> | undefined;
	/** Store the name, and give it back as `active`. */
	readonly onactivechange: (active: QuestionName<Qs> | undefined) => void;
	readonly replies: Replies<Qs>;
	/** Store the replies, and give them back as `replies`. */
	readonly onreplieschange: (replies: Replies<Qs>) => void;
	/** Keys that choose an answer. */
	readonly shortcuts: QuestionnaireShortcuts | undefined;
	/** The app's own errors, such as from a server. They are shown, but do not stop anyone. */
	readonly errors: { readonly [Name in QuestionName<Qs>]?: string | undefined } | undefined;
	/** Shown when a required question has no answer. */
	readonly requiredMessage: string;
	/** Shown when any other question is neither answered nor skipped. */
	readonly unansweredMessage: string;
	/** Runs only when every question passed. */
	readonly onsubmit: ((event: SubmitEvent, answers: Answers<Qs, Off>) => void) | undefined;
}

export interface QuestionnaireChoice {
	readonly value: string;
	readonly label: string;
	readonly labelId: string;
	readonly description: string | undefined;
	readonly descriptionId: string;
	/** The key that chooses it. */
	readonly shortcut: string | undefined;
	/** For the radio or checkbox. */
	readonly input: HTMLInputAttributes;
}

export interface Questionnaire {
	/** The question on screen. `undefined` if every question is disabled. */
	readonly question: Question | undefined;
	readonly status: QuestionStatus;
	readonly error: string | undefined;
	/** Counted from 1. */
	readonly current: number;
	readonly total: number;
	/** Which buttons to show. */
	readonly shows: { readonly [Button in 'previous' | 'skip' | 'next' | 'submit']: boolean };
	readonly previous: () => void;
	/** Goes on to the next question. On the last one it moves focus to the submit button. */
	readonly skip: () => void;
	readonly next: () => void;
	/** For the `<form>`. */
	readonly form: Attachment<HTMLFormElement>;
	/** For the `<fieldset>`. Put it in `{#key question.name}`, so that no input is used twice. */
	readonly fieldset: HTMLFieldsetAttributes;
	readonly titleId: string;
	readonly descriptionId: string;
	readonly errorId: string;
	/** The fixed answers of the question on screen. */
	readonly choices: readonly QuestionnaireChoice[];
	/** For the text `<input>`. It has the question's `text.label` as its name. */
	readonly text: HTMLInputAttributes;
}

/** Shows one question at a time in a form. Everything a browser is not needed for is in `rules.ts`. */
export function createQuestionnaire<Qs extends Questions, Off extends QuestionName<Qs> = never>(
	typed: () => QuestionnaireOptions<Qs, Off>
): Questionnaire {
	// Names and values only come from `questions`, so the types of one question are not needed here.
	const options = typed as unknown as () => Omit<
		QuestionnaireOptions<Questions, string>,
		'replies' | 'onreplieschange' | 'onsubmit'
	> & {
		readonly replies: { readonly [name: string]: AnyReply | undefined };
		readonly onreplieschange: (replies: { readonly [name: string]: AnyReply | undefined }) => void;
		readonly onsubmit: ((event: SubmitEvent, answers: Record<string, unknown>) => void) | undefined;
	};

	const initial = untrack(() => ({ active: options().active, replies: { ...options().replies } }));
	/** Questions that failed a check. Their error shows for as long as they are unanswered. */
	let rejected: readonly string[] = $state.raw([]);

	let form: HTMLFormElement | undefined;
	let lastFocus: Element | undefined;

	const active = $derived.by(() => {
		const { questions, disabled } = options();
		const list = questions.map(({ name }) => ({ name, disabled: disabled.includes(name) }));
		return visibleQuestion(options(), list, options().active);
	});
	const enabled = $derived(
		options()
			.questions.filter(({ name }) => !options().disabled.includes(name))
			.map((question) => {
				const reply = currentReply(question, options().replies[question.name]);
				const status: QuestionStatus = reply?.status ?? 'unanswered';
				return { question, name: question.name, reply, status };
			})
	);
	const at = $derived(enabled.findIndex(({ name }) => name === active));
	const step = $derived(enabled[at]);
	const status: QuestionStatus = $derived(step?.status ?? 'unanswered');
	const last = $derived(at === enabled.length - 1);
	const shown = $derived(
		step ? filled(step.question, step.reply?.value ?? step.reply?.kept) : undefined
	);
	const start = $derived(
		step
			? filled(step.question, initial.replies[step.name]?.value ?? initial.replies[step.name]?.kept)
			: undefined
	);
	const error = $derived.by(() => {
		if (!step) return undefined;
		if (status === 'unanswered' && rejected.includes(step.name)) {
			return step.question.required ? options().requiredMessage : options().unansweredMessage;
		}
		return options().errors?.[step.name] || undefined;
	});

	const id = (part: string) => `${options().uid}-${part}`;
	const described = $derived(
		[step?.question.description && id('description'), error && id('error')]
			.filter(Boolean)
			.join(' ') || undefined
	);

	const choices = $derived.by((): readonly QuestionnaireChoice[] => {
		const { shortcuts, uid } = options();
		const question = step?.question;
		return (question?.choices ?? []).map(({ value, label, description, disabled }, index) => {
			const labelId = `${uid}-label-${index}`;
			const descriptionId = `${uid}-description-${index}`;
			const shortcut = question && shortcuts && shortcutOf(question, shortcuts, value);
			const choose = (event: Event & { currentTarget: HTMLInputElement }) => {
				// Safari does not focus what is clicked, and then Enter would not go on.
				event.currentTarget.focus();
				reply({ type: 'choose', value });
			};
			return {
				value,
				label,
				labelId,
				description,
				descriptionId,
				shortcut,
				input: {
					name: question?.name,
					value,
					disabled: disabled ?? false,
					checked: shown?.choices.includes(value) ?? false,
					defaultChecked: start?.choices.includes(value) ?? false,
					// Firefox would otherwise restore an old answer after a reload.
					autocomplete: 'off',
					'aria-labelledby': labelId,
					'aria-describedby': description ? descriptionId : undefined,
					'aria-keyshortcuts': shortcut,
					...(question?.type === 'single'
						? // Not `change`, which does not come for the checked radio of a skipped question.
							{ type: 'radio', onclick: choose }
						: { type: 'checkbox', onchange: choose, 'aria-invalid': error ? true : undefined })
				}
			};
		});
	});

	/** What is sent for a question. */
	function sent({ question, reply }: (typeof enabled)[number]) {
		const { choices, text } = filled(question, reply?.value);
		return { choices, text: text.trim() };
	}

	const fieldsetElement = () => form?.querySelector<HTMLElement>('[data-question]');
	const focusQuestion = () => fieldsetElement()?.focus();
	const focusAnswer = () =>
		fieldsetElement()?.querySelector<HTMLElement>('input:not(:disabled)')?.focus();

	function reply(signal: ReplySignal) {
		if (!step) return;
		const next = nextReply(options(), step.question, step.reply, signal);
		options().onreplieschange({ ...options().replies, [step.name]: next });
	}

	function run(move: Move) {
		switch (move.type) {
			case 'go':
				options().onactivechange(move.to);
				void tick().then(focusQuestion);
				break;
			case 'reject':
				if (!rejected.includes(move.at)) rejected = [...rejected, move.at];
				options().onactivechange(move.at);
				void tick().then(focusAnswer);
				break;
			case 'submit':
				form?.requestSubmit();
		}
	}
	const move = (signal: MoveSignal) => run(nextMove(enabled, active, signal));

	function skip() {
		reply({ type: 'skip' });
		if (!last) return move('forward-if-done');
		void tick().then(() => form?.querySelector<HTMLElement>('button[type="submit"]')?.focus());
	}

	function onkeydown(event: KeyboardEvent) {
		// Safari ends a composition before the Enter that confirmed it, and marks that Enter with 229.
		if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
		if (event.altKey || event.shiftKey || !(event.target instanceof HTMLElement)) return;
		const mod = event.ctrlKey || event.metaKey;
		if (mod && event.key !== 'Enter') return;

		const { target } = event;
		const place = placeOf(target);
		const chosen =
			target instanceof HTMLInputElement &&
			(place === 'text' ? target.value.trim() !== '' : target.checked);
		const key =
			event.key === 'Enter'
				? mod
					? 'Mod+Enter'
					: 'Enter'
				: event.key === 'ArrowLeft' || event.key === 'ArrowRight'
					? event.key
					: 'character';
		const direction = getComputedStyle(target).direction === 'rtl' ? 'rtl' : 'ltr';
		const action = keyAction(key, place, chosen, direction);
		if (action === 'none') return;
		if (action === 'shortcut') return chooseByKey(event);
		event.preventDefault();
		if (event.repeat || action === 'swallow') return;
		move(action);
	}

	function chooseByKey(event: KeyboardEvent) {
		const { shortcuts } = options();
		if (!shortcuts || event.repeat) return;
		// A Korean or Cyrillic layout has no A to Z, so there the position of the key counts.
		const letter = /^[a-z0-9]$/i.test(event.key) ? event.key : event.code.replace(/^Key/, '');
		const input = [...(fieldsetElement()?.querySelectorAll('input') ?? [])].find(
			(input) =>
				placeOf(input) !== 'text' &&
				step &&
				shortcutOf(step.question, shortcuts, input.value) === letter.toUpperCase()
		);
		if (!input) return;
		event.preventDefault();
		input.click();
	}

	function onsubmit(event: SubmitEvent) {
		const result = nextMove(enabled, active, 'submit');
		if (result.type === 'submit') {
			const answers = enabled.flatMap((step) => {
				const value = valueOf(step.question, sent(step));
				return value === undefined ? [] : [[step.name, value]];
			});
			return options().onsubmit?.(event, Object.fromEntries(answers));
		}
		event.preventDefault();
		// Nothing else that listens, such as SvelteKit's `enhance`, may send it.
		event.stopImmediatePropagation();
		run(result);
	}

	return {
		get question() {
			return step?.question;
		},
		get status() {
			return status;
		},
		get error() {
			return error;
		},
		get current() {
			return at + 1;
		},
		get total() {
			return enabled.length;
		},
		get shows() {
			return {
				previous: at > 0,
				skip: !!step && !step.question.required,
				next: !last,
				submit: last
			};
		},
		previous: () => move('previous'),
		skip,
		next: () => move('next'),
		form(element) {
			form = element;
			element.noValidate = true;
			const listeners = new AbortController();
			const { signal } = listeners;
			on(element, 'keydown', onkeydown, { signal });
			on(element, 'submit', onsubmit, { signal, capture: true });
			on(
				element,
				'click',
				(event) => {
					// Submit takes the place of Next, so the second click of a double click could land on it.
					const submit = (event.target as Element).closest('[type="submit"]');
					if (submit && event.detail > 1) event.preventDefault();
				},
				{ signal }
			);
			on(
				element,
				'formdata',
				({ formData }) => {
					// Only the question on screen is in the page, so all of them are written here.
					for (const { name } of options().questions) formData.delete(name);
					for (const step of enabled) {
						const { choices, text } = sent(step);
						for (const value of text ? [...choices, text] : choices) {
							formData.append(step.name, value);
						}
					}
				},
				{ signal }
			);
			on(
				element.ownerDocument,
				'reset',
				(event) => {
					// Later listeners can still cancel the reset. A microtask would run before them when the
					// user, not a script, starts it.
					setTimeout(() => {
						if (signal.aborted || event.target !== element || event.defaultPrevented) return;
						rejected = [];
						options().onreplieschange(initial.replies);
						options().onactivechange(initial.active);
					});
				},
				{ signal }
			);

			on(element, 'focusin', (event) => (lastFocus = event.target as Element), { signal });
			on(
				element,
				'focusout',
				(event) => {
					const left = event.target as Element;
					// A question that is taken out of the page also loses focus, but then it is gone.
					queueMicrotask(() => {
						if (left === lastFocus && left.isConnected) lastFocus = undefined;
					});
				},
				{ signal }
			);
			let before = untrack(() => active);
			$effect(() => {
				const now = active;
				untrack(() => {
					if (now !== options().active) options().onactivechange(now);
					if (now === before) return;
					before = now;
					// The app changed the question. Focus follows only if it was in here.
					const focus = element.ownerDocument.activeElement;
					if (element.contains(focus) || (lastFocus && !lastFocus.isConnected)) focusQuestion();
				});
			});
			return () => {
				listeners.abort();
				form = undefined;
			};
		},
		get fieldset() {
			const single = step?.question.type === 'single';
			return {
				'data-question': step?.name,
				'data-status': status,
				tabindex: -1,
				'aria-labelledby': id('title'),
				'aria-describedby': described,
				// A plain group can be neither required nor invalid. Its inputs say it then.
				...(single && {
					role: 'radiogroup',
					'aria-required': step.question.required ? true : undefined,
					'aria-invalid': error ? true : undefined
				})
			};
		},
		get titleId() {
			return id('title');
		},
		get descriptionId() {
			return id('description');
		},
		get errorId() {
			return id('error');
		},
		get choices() {
			return choices;
		},
		get text(): HTMLInputAttributes {
			const question = step?.question;
			return {
				type: 'text',
				name: question?.name,
				value: shown?.text ?? '',
				defaultValue: start?.text ?? '',
				placeholder: question?.text?.placeholder,
				autocomplete: 'off',
				'aria-label': question?.text?.label,
				'aria-required': question?.type === 'text' && question.required ? true : undefined,
				'aria-invalid': error ? true : undefined,
				'aria-describedby': error ? id('error') : undefined,
				oninput: (event) => reply({ type: 'write', text: event.currentTarget.value })
			};
		}
	};
}

function placeOf(target: HTMLElement): KeyPlace {
	if (target instanceof HTMLInputElement && (target.type === 'radio' || target.type === 'checkbox')) {
		return target.type;
	}
	return target.matches('input, textarea, select') || target.isContentEditable
		? 'text'
		: 'elsewhere';
}
