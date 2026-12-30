// Type tests. `pnpm run check` fails if a rule is broken or a wrong use stops being an error.
import type { Attachment } from 'svelte/attachments';
import { focus as focusAttachment, hover as hoverAttachment } from './index.js';
import {
	createFocusMachine,
	type FocusMachine,
	type FocusRules,
	type FocusSignal,
	type FocusSignalType,
	type FocusState,
	type FocusStateName
} from './focus-machine.js';
import {
	createHoverMachine,
	type HoverMachine,
	type HoverRules,
	type HoverSignal,
	type HoverSignalType,
	type HoverState,
	type HoverStateName
} from './hover-machine.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};
const expectNever = <T extends never>(): T | void => {};

/** What must have started, and not ended, in each state. Newest first. */
type Open = {
	hover: { idle: []; hovered: ['hover'] };
	focus: { idle: []; focused: ['focus']; focusvisible: ['focusvisible', 'focus'] };
};

/** What is open after running these actions, or `never` if one ends what is not the newest. */
type Run<Now extends string[], Runs> = Runs extends [infer First, ...infer Rest]
	? First extends `${infer What}start`
		? Run<[What, ...Now], Rest>
		: First extends `${infer What}end`
			? Now extends [What, ...infer Older extends string[]]
				? Run<Older, Rest>
				: never
			: never
	: Now;

/** Transitions that leave a start without its end, end one twice, or go to an unknown state. */
type Unbalanced<Rules, States extends Record<string, string[]>> = {
	[Name in keyof Rules]: {
		[Type in keyof Rules[Name]]: Rules[Name][Type] extends { to: infer To; runs: infer Runs }
			? To extends keyof States
				? Name extends keyof States
					? Equal<Run<States[Name], Runs>, States[To]> extends true
						? never
						: [Name, Type]
					: [Name, Type]
				: [Name, Type]
			: [Name, Type];
	}[keyof Rules[Name]];
}[keyof Rules];
expectNever<Unbalanced<HoverRules, Open['hover']>>();
expectNever<Unbalanced<FocusRules, Open['focus']>>();
// The check itself can fail.
expectTrue<
	Equal<
		Unbalanced<
			{ focusvisible: { blur: { to: 'idle'; runs: ['focusend'] } } },
			Open['focus']
		>,
		['focusvisible', 'blur']
	>
>();

/** States that `cancel` does not return to idle, where the element could look stuck. */
type Stuck<Rules> = {
	[Name in Exclude<keyof Rules, 'idle'>]: Rules[Name] extends { cancel: { to: 'idle' } }
		? never
		: Name;
}[Exclude<keyof Rules, 'idle'>];
expectNever<Stuck<HoverRules>>();
expectNever<Stuck<FocusRules>>();

/** Every state has rules, and every rule is for a known signal. */
expectTrue<Equal<keyof HoverRules, HoverStateName>>();
expectTrue<Equal<keyof FocusRules, FocusStateName>>();
type SignalsIn<Rules> = { [Name in keyof Rules]: keyof Rules[Name] }[keyof Rules];
expectTrue<Equal<SignalsIn<HoverRules>, HoverSignalType>>();
expectTrue<Equal<SignalsIn<FocusRules>, FocusSignalType>>();

type Button = HTMLButtonElement;

const hover = createHoverMachine<Button>();
const focus = createFocusMachine<Button>();

export const wrongHover: HoverMachine<Button> = {
	idle: {
		...hover.idle,
		// @ts-expect-error an ignored signal cannot have a transition
		leave: (state) => ({ state, actions: [] })
	},
	hovered: {
		...hover.hovered,
		// @ts-expect-error leaving must report the end
		leave: () => ({ state: { name: 'idle' }, actions: [] })
	}
};

export const wrongFocus: Pick<FocusMachine<Button>, 'focused' | 'focusvisible'> = {
	focused: {
		...focus.focused,
		// @ts-expect-error showing focus cannot lose it
		show: () => ({ state: { name: 'idle' }, actions: [] })
	},
	focusvisible: {
		...focus.focusvisible,
		blur: ({ currentTarget }, { event }) => ({
			state: { name: 'idle' },
			// @ts-expect-error focus cannot end without its visibility ending first
			actions: [{ type: 'focusend', event, currentTarget }]
		})
	}
};

export function enter(event: PointerEvent, currentTarget: Button): HoverSignal<Button> {
	// @ts-expect-error touch cannot hover
	return { type: 'enter', cause: 'browser:pointerenter', input: 'touch', event, currentTarget };
}

// @ts-expect-error a blur must say what caused it
export const unexplained: FocusSignal<Button, 'blur'> = { type: 'blur', event: new FocusEvent('blur') };

export function read(hovered: HoverState<Button>, focused: FocusState<Button>) {
	// @ts-expect-error there may be no pointer
	void hovered.input;
	// @ts-expect-error there may be no focus
	void focused.currentTarget;
}

// `{@attach}` expects an attachment for any element. That must not turn `currentTarget` into `any`.
export const attached = [
	hoverAttachment(() => ({
		onhoverstart: ({ currentTarget }) => expectTrue<Equal<typeof currentTarget, HTMLElement>>()
	})),
	focusAttachment(() => ({
		onfocusstart: ({ currentTarget }) => expectTrue<Equal<typeof currentTarget, HTMLElement>>()
	}))
] satisfies Attachment<any>[];
