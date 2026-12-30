import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import type { ActionProps } from './actions.js';
import {
	createFocusMachine,
	nextFocus,
	type FocusSignal,
	type FocusState,
	type ShowCause
} from './focus-machine.js';

export type FocusOptions<Target extends Element = Element> = Pick<
	ActionProps<Target>,
	'onfocusstart' | 'onfocusend' | 'onfocusvisiblestart' | 'onfocusvisibleend'
>;

/**
 * Reports focus on an element, and whether it should be visible.
 *
 * ```svelte
 * <button {@attach focus(() => ({ onfocusvisiblestart, onfocusvisibleend }))}>Save</button>
 * ```
 *
 * It follows the browser's `:focus-visible`, so it agrees with your CSS. Focus on a child
 * does not count. It moves no focus and adds no `tabindex`.
 */
export function focus<Target extends HTMLElement>(
	options: () => FocusOptions<Target>
): Attachment<NoInfer<Target>> {
	const machine = createFocusMachine<Target>();

	return (element) => {
		const view = element.ownerDocument.defaultView ?? window;
		const listeners = new AbortController();
		const untilDetached = { signal: listeners.signal };
		let state: FocusState<Target> = { name: 'idle' };
		/** Listens for keys while the element is focused but not visibly so. */
		let keys: AbortController | undefined;

		function send(signal: FocusSignal<Target>) {
			const step = nextFocus(machine, state, signal);
			if (!step) return;

			state = step.state;
			keys?.abort();
			keys = state.name === 'focused' ? listenForKeys() : undefined;

			for (const action of step.actions) {
				if (action.type === 'focusstart') options().onfocusstart?.(action);
				else if (action.type === 'focusend') options().onfocusend?.(action);
				else if (action.type === 'focusvisiblestart') options().onfocusvisiblestart?.(action);
				else options().onfocusvisibleend?.(action);
			}
		}

		function showIfVisible(cause: ShowCause, event: FocusEvent | KeyboardEvent | undefined) {
			if (element.matches(':focus-visible')) send({ type: 'show', cause, event });
		}

		/** Some browsers start to show focus when a key is pressed. There is no event for that. */
		function listenForKeys() {
			const controller = new AbortController();
			view.addEventListener('keydown', (event) => showIfVisible('browser:later-key', event), {
				capture: true,
				signal: controller.signal
			});
			return controller;
		}

		on(
			element,
			'focus',
			(event) => {
				send({ type: 'focus', cause: 'browser:focus', event, currentTarget: element });
				showIfVisible('browser:with-focus', event);
			},
			untilDetached
		);
		on(
			element,
			'blur',
			(event) => {
				// The element keeps its place when the whole window loses focus, and gets it back later.
				const kept = element.matches(':focus');
				send({ type: 'blur', cause: kept ? 'browser:window-blur' : 'browser:blur', event });
			},
			untilDetached
		);

		// Focus can come first, such as from `autofocus` or before hydration. If the window is not
		// focused, the browser sends `focus` when it is.
		untrack(() => {
			if (!element.matches(':focus') || !element.ownerDocument.hasFocus()) return;
			send({
				type: 'focus',
				cause: 'focus:already-there',
				event: undefined,
				currentTarget: element
			});
			showIfVisible('browser:with-focus', undefined);
		});

		return () => {
			listeners.abort();
			// Firefox and Safari send no `blur` for a removed element.
			send({ type: 'cancel', cause: 'app:removed' });
		};
	};
}
