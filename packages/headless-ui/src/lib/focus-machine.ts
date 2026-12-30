/**
 * The rules of focus, and of whether it should be visible. `FocusRules` is the single source:
 * `FocusMachine` is derived from it.
 *
 * Whether focus is visible is the browser's answer, `:focus-visible`. The code that turns DOM events
 * into signals must send `show` whenever that starts to match, right after `focus` or later.
 */
import type {
	FocusEnd,
	FocusStart,
	FocusVisibleEnd,
	FocusVisibleStart
} from './actions.js';
import { next, type Go, type Machine, type Step } from './machine.js';

/** Focus cannot be visible without being there, so that is not a state. */
type FocusStates<Target extends Element> = {
	idle: { readonly name: 'idle' };
	/** Focused, but not to be shown, such as after a mouse click on a button. */
	focused: { readonly name: 'focused'; readonly currentTarget: Target };
	focusvisible: { readonly name: 'focusvisible'; readonly currentTarget: Target };
};

type FocusSignals<Target extends Element> = {
	focus: {
		readonly type: 'focus';
		readonly cause: FocusCause;
		readonly event: FocusEvent | undefined;
		readonly currentTarget: Target;
	};
	show: {
		readonly type: 'show';
		readonly cause: ShowCause;
		readonly event: FocusEvent | KeyboardEvent | undefined;
	};
	blur: { readonly type: 'blur'; readonly cause: BlurCause; readonly event: FocusEvent };
	cancel: { readonly type: 'cancel'; readonly cause: 'app:removed' };
};

/** Where focus came from. The part before the colon is who noticed. */
export type FocusCause = 'browser:focus' | 'focus:already-there';

/** When the browser decided to show it. */
export type ShowCause = 'browser:with-focus' | 'browser:later-key';

export type BlurCause = 'browser:blur' | 'browser:window-blur';

type FocusActions<Target extends Element> = {
	focusstart: FocusStart<Target>;
	focusend: FocusEnd<Target>;
	focusvisiblestart: FocusVisibleStart<Target>;
	focusvisibleend: FocusVisibleEnd<Target>;
};

export type FocusStateName = keyof FocusStates<Element>;
export type FocusSignalType = keyof FocusSignals<Element>;

export type FocusState<
	Target extends Element = Element,
	Name extends FocusStateName = FocusStateName
> = FocusStates<Target>[Name];

export type FocusSignal<
	Target extends Element = Element,
	Type extends FocusSignalType = FocusSignalType
> = FocusSignals<Target>[Type];

/**
 * Every transition. A signal that is not listed for a state is ignored in it. Nothing goes from
 * `focusvisible` to `focused`: once a browser shows focus, it does so until the focus is lost.
 */
export type FocusRules = {
	idle: {
		focus: Go<'focused', ['focusstart']>;
	};
	focused: {
		show: Go<'focusvisible', ['focusvisiblestart']>;
		blur: Go<'idle', ['focusend']>;
		cancel: Go<'idle', ['focusend']>;
	};
	focusvisible: {
		blur: Go<'idle', ['focusvisibleend', 'focusend']>;
		cancel: Go<'idle', ['focusvisibleend', 'focusend']>;
	};
};

export type FocusMachine<Target extends Element = Element> = Machine<
	FocusStates<Target>,
	FocusSignals<Target>,
	FocusActions<Target>,
	FocusRules
>;

export function createFocusMachine<Target extends Element>(): FocusMachine<Target> {
	return {
		idle: {
			focus: (_, { event, currentTarget }) => ({
				state: { name: 'focused', currentTarget },
				actions: [{ type: 'focusstart', event, currentTarget }]
			}),
			show: null,
			blur: null,
			cancel: null
		},
		focused: {
			focus: null,
			show: ({ currentTarget }, { event }) => ({
				state: { name: 'focusvisible', currentTarget },
				actions: [{ type: 'focusvisiblestart', event, currentTarget }]
			}),
			blur: ({ currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'focusend', event, currentTarget }]
			}),
			cancel: ({ currentTarget }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'focusend', event: undefined, currentTarget }]
			})
		},
		focusvisible: {
			focus: null,
			show: null,
			blur: ({ currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [
					{ type: 'focusvisibleend', event, currentTarget },
					{ type: 'focusend', event, currentTarget }
				]
			}),
			cancel: ({ currentTarget }) => ({
				state: { name: 'idle' },
				actions: [
					{ type: 'focusvisibleend', event: undefined, currentTarget },
					{ type: 'focusend', event: undefined, currentTarget }
				]
			})
		}
	};
}

type FocusAction<Target extends Element> = FocusActions<Target>[keyof FocusActions<Target>];

/** The step for a signal, or `undefined` if the state ignores it. */
export function nextFocus<Target extends Element>(
	machine: FocusMachine<Target>,
	state: FocusState<Target>,
	signal: FocusSignal<Target>
): Step<FocusState<Target>, FocusAction<Target>> | undefined {
	return next(machine, state, signal);
}
