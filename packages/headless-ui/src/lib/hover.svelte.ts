import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import type { ActionProps, HoverInput } from './actions.js';
import {
	createHoverMachine,
	nextHover,
	type EnterCause,
	type HoverSignal,
	type HoverState,
	type LeaveCause,
	type NotAHover
} from './hover-machine.js';

export type HoverOptions<Target extends Element = Element> = Pick<
	ActionProps<Target>,
	'onhoverstart' | 'onhoverend'
> & {
	/** Ignores new hovers, and ends a current one. */
	disabled?: boolean | null | undefined;
};

/**
 * Reports a mouse or pen resting on an element. Touch never hovers.
 *
 * ```svelte
 * <button {@attach hover(() => ({ onhoverstart, onhoverend }))}>Save</button>
 * ```
 *
 * Like `:hover`, it includes the element's children, and native disabling does not stop it, so a
 * disabled button can still explain itself. Never make hover the only way to reach something.
 */
export function hover<Target extends HTMLElement>(
	options: () => HoverOptions<Target>
): Attachment<NoInfer<Target>> {
	const machine = createHoverMachine<Target>();
	// Created out here for the same reason as in `press`: a new handler must not end the hover.
	const disabled = $derived(Boolean(options().disabled));

	return (element) => {
		if (disabled) return;

		const view = element.ownerDocument.defaultView ?? window;
		const listeners = new AbortController();
		const untilDetached = { signal: listeners.signal };
		let state: HoverState<Target> = { name: 'idle' };
		/** Listens outside the element while it is hovered. */
		let elsewhere: AbortController | undefined;
		let lastTouch = -Infinity;

		function send(signal: HoverSignal<Target>) {
			const step = nextHover(machine, state, signal);
			if (!step) return;

			state = step.state;
			elsewhere?.abort();
			elsewhere = state.name === 'hovered' ? listenElsewhere() : undefined;

			for (const action of step.actions) {
				if (action.type === 'hoverstart') options().onhoverstart?.(action);
				else options().onhoverend?.(action);
			}
		}

		function enter(cause: EnterCause, event: PointerEvent) {
			const input = readInput(event);
			if (isHover(input)) {
				send({ type: 'enter', cause, input, event, currentTarget: element });
			}
		}

		function leave(cause: LeaveCause, event: PointerEvent) {
			if (isHover(readInput(event))) send({ type: 'leave', cause, event });
		}

		function readInput(event: PointerEvent): HoverInput | NotAHover | undefined {
			if (event.pointerType === 'touch') return 'input:touch';
			if (event.pointerType === 'pen') return 'pen';
			if (event.pointerType !== 'mouse') return undefined;
			// iOS repeats a tap as a mouse: https://bugs.webkit.org/show_bug.cgi?id=214609
			const repeated = event.timeStamp - lastTouch < MOUSE_AFTER_TOUCH;
			return repeated && state.name === 'idle' ? 'browser:mouse-after-touch' : 'mouse';
		}

		/**
		 * Safari has skipped `pointerleave` when what was under the pointer is removed. The next
		 * `pointerover` still says where the pointer went.
		 */
		function listenElsewhere() {
			const controller = new AbortController();
			view.addEventListener(
				'pointerover',
				(event) => {
					if (!event.composedPath().includes(element)) {
						leave('hover:pointerover-elsewhere', event);
					}
				},
				{ capture: true, signal: controller.signal }
			);
			return controller;
		}

		for (const type of ['pointerup', 'pointercancel'] as const) {
			view.addEventListener(
				type,
				(event) => {
					if (event.pointerType === 'touch') lastTouch = event.timeStamp;
				},
				{ capture: true, signal: listeners.signal }
			);
		}

		on(element, 'pointerenter', (event) => enter('browser:pointerenter', event), untilDetached);
		// The pointer can already be here when this attaches, or when `disabled` is lifted.
		on(element, 'pointermove', (event) => enter('hover:pointermove', event), untilDetached);
		on(element, 'pointerleave', (event) => leave('browser:pointerleave', event), untilDetached);

		return () => {
			listeners.abort();
			send({ type: 'cancel', cause: 'app:disabled-or-removed' });
		};
	};
}

/** How long a mouse event after a touch is taken to be the same touch. */
const MOUSE_AFTER_TOUCH = 500;

function isHover(input: HoverInput | NotAHover | undefined): input is HoverInput {
	return input === 'mouse' || input === 'pen';
}
