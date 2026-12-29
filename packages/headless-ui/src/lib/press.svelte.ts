import type { Attachment } from 'svelte/attachments';
import type { ActionProps } from './actions.js';
import {
	createPressMachine,
	nextPress,
	type PressSignal,
	type PressState
} from './press-machine.js';

export type PressOptions<Target extends Element = Element> = Pick<
	ActionProps<Target>,
	'onpressstart' | 'onpress' | 'onpressend'
> & {
	/**
	 * Runs when the element should start or stop looking pressed. Unlike `onpressend`, this includes
	 * moving off the element and back while holding. A virtual press has no hold, so it is not called.
	 */
	onpresschange?: ((pressed: boolean) => void) | undefined;
	/** Ignores new presses, and ends a current one as not completed. */
	disabled?: boolean | null | undefined;
};

/**
 * Reports presses on an element from a mouse, pen, touch, keyboard or assistive technology.
 *
 * ```svelte
 * <button {@attach press(() => ({ onpress, disabled }))}>Save</button>
 * ```
 *
 * It adds no role, focus or `disabled` attribute, so prefer a native `<button>`. Native behaviour,
 * such as submitting a form or following a link, still happens.
 */
export function press<Target extends HTMLElement>(
	options: () => PressOptions<Target>
): Attachment<Target> {
	const machine = createPressMachine<Target>();
	// A derived, so that a new handler does not restart the attachment and cancel the press. It must
	// be created out here: an effect does not track a derived that it creates itself.
	const disabled = $derived(Boolean(options().disabled));

	return (element) => {
		if (disabled) return;

		const view = element.ownerDocument.defaultView ?? window;
		const listeners = new AbortController();
		let state: PressState<Target> = { name: 'idle' };
		/** Listens outside the element while it is held, because the end can happen anywhere. */
		let hold: AbortController | undefined;
		let reportedPressed = false;
		let sawPointer = false;
		let ignoreKeyClick = false;

		function send(signal: PressSignal<Target>) {
			const step = nextPress(machine, state, signal);
			if (!step) return;

			state = step.state;
			if (state.name === 'idle') {
				hold?.abort();
				hold = undefined;
			} else {
				hold ??= listenForEnd();
			}

			// The state is final by now, so a handler can safely disable or remove the element.
			try {
				for (const action of step.actions) {
					if (action.type === 'pressstart') options().onpressstart?.(action);
					else if (action.type === 'pressend') options().onpressend?.(action);
					else options().onpress?.(action);
				}
			} finally {
				// Even if a handler throws, or the element would be left looking pressed.
				reportPressed();
			}
		}

		function reportPressed() {
			const pressed = state.name === 'pointerinside' || state.name === 'keyheld';
			if (pressed === reportedPressed) return;
			reportedPressed = pressed;
			options().onpresschange?.(pressed);
		}

		function listenForEnd() {
			const controller = new AbortController();
			const on = { capture: true, signal: controller.signal };
			const cancel = (event: Event) => send({ type: 'cancel', event });

			view.addEventListener(
				'pointerup',
				(event) => {
					if (!isHeldPointer(event)) return;
					if (event.pointerType === 'touch') blockClickThrough(event.pointerId);
					sendPointer('pointerup', event);
				},
				on
			);
			view.addEventListener(
				'pointercancel',
				(event) => {
					if (isHeldPointer(event)) cancel(event);
				},
				on
			);
			view.addEventListener(
				'keyup',
				(event) => {
					if (state.name !== 'keyheld') return;
					if (event.key === state.key) {
						ignoreNextKeyClick();
						send({ type: 'keyup', event });
					} else if (event.key === 'Meta') {
						// macOS sends no keyup for a key released while Command is down.
						cancel(event);
					}
				},
				on
			);
			view.addEventListener('contextmenu', cancel, on);
			// Safari sends no pointercancel when a drag starts.
			view.addEventListener('dragstart', cancel, on);
			view.addEventListener(
				'blur',
				(event) => {
					const lostKeyFocus = state.name === 'keyheld' && event.target === element;
					if (event.target === view || lostKeyFocus) cancel(event);
				},
				on
			);
			return controller;
		}

		function isHeldPointer(event: PointerEvent) {
			return 'pointerId' in state && state.pointerId === event.pointerId;
		}

		function sendPointer(
			type: 'pointerleave' | 'pointerenter' | 'pointerup',
			event: PointerEvent
		) {
			if (isPointerInput(event.pointerType)) {
				send({ type, input: event.pointerType, event });
			}
		}

		/**
		 * The click after a touch goes to whatever is under the finger by then. If a handler removed
		 * or covered the element, that is something the user did not press.
		 */
		function blockClickThrough(pointerId: number) {
			const controller = new AbortController();
			const on = { capture: true, signal: controller.signal };
			view.addEventListener('pointerdown', () => controller.abort(), on);
			view.addEventListener(
				'click',
				(event) => {
					// Older browsers have no `pointerId` on a click.
					if ((event.pointerId ?? pointerId) !== pointerId) return;
					controller.abort();
					if (event.target instanceof view.Node && element.contains(event.target)) return;
					event.preventDefault();
					event.stopImmediatePropagation();
				},
				on
			);
		}

		/** The browser clicks a native button right after keyup, in the same task. */
		function ignoreNextKeyClick() {
			ignoreKeyClick = true;
			setTimeout(() => (ignoreKeyClick = false));
		}

		const on = { signal: listeners.signal };

		element.addEventListener(
			'pointerdown',
			(event) => {
				if (event.button !== 0 || !isPointerInput(event.pointerType)) return;
				sawPointer = true;
				// Touch is captured by default, which would hide leaving the element.
				if (element.hasPointerCapture(event.pointerId)) {
					element.releasePointerCapture(event.pointerId);
				}
				send({
					type: 'pointerdown',
					input: event.pointerType,
					event,
					currentTarget: element
				});
			},
			on
		);
		for (const type of ['pointerleave', 'pointerenter'] as const) {
			element.addEventListener(
				type,
				(event) => {
					if (isHeldPointer(event)) sendPointer(type, event);
				},
				on
			);
		}

		element.addEventListener(
			'keydown',
			(event) => {
				if (event.target !== element || !pressesWith(element, event.key)) return;
				// Stop the page from scrolling. Native controls handle this themselves.
				if (event.key === ' ' && !element.matches(NATIVE)) event.preventDefault();
				if (event.repeat) return ignoreNextKeyClick();
				if (event.metaKey) return;
				send({ type: 'keydown', event, currentTarget: element });
			},
			on
		);

		element.addEventListener(
			'click',
			(event) => {
				const pointerType = 'pointerType' in event ? event.pointerType : '';
				// `detail` counts pointer clicks, for browsers whose click has no `pointerType`.
				const fromPointer = isPointerInput(pointerType) || (event.detail > 0 && sawPointer);
				sawPointer = false;
				if (fromPointer || ignoreKeyClick) return;
				send({ type: 'virtualclick', event, currentTarget: element });
			},
			on
		);

		return () => {
			listeners.abort();
			send({ type: 'cancel', event: undefined });
		};
	};
}

const NATIVE = 'button, input, summary, a[href]';

function isPointerInput(type: unknown): type is 'mouse' | 'pen' | 'touch' {
	return type === 'mouse' || type === 'pen' || type === 'touch';
}

/** Links follow Enter only. Space scrolls the page, as on any link. */
function pressesWith(element: Element, key: string) {
	return key === 'Enter' || (key === ' ' && !element.matches('a[href]'));
}
