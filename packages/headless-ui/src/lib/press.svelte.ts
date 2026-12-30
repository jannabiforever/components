import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import type { ActionProps } from './actions.js';
import {
	createPressMachine,
	nextPress,
	type ClickCause,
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
	/**
	 * Ignores new presses, and ends a current one as not completed. This does not disable the element
	 * itself, so a button still submits unless it has a native `disabled` too.
	 */
	disabled?: boolean | null | undefined;
};

/**
 * Reports presses on an element from a mouse, pen, touch, keyboard or assistive technology.
 *
 * ```svelte
 * <button {@attach press(() => ({ onpress, disabled }))}>Save</button>
 * ```
 *
 * `onpress` runs on the browser's own click, so it follows what the browser counts as one:
 * `preventDefault()`, `stopPropagation()` and native disabling all work as they do for `onclick`.
 *
 * It adds no role, focus or `disabled` attribute, so prefer a native `<button>`. On any other
 * element, Enter and Space make a click, as they do on a button.
 */
export function press<Target extends HTMLElement>(
	options: () => PressOptions<Target>
	// Without `NoInfer`, `{@attach}` infers `any` and the handlers lose their types.
): Attachment<NoInfer<Target>> {
	const machine = createPressMachine<Target>();
	// A derived, so that a new handler does not restart the attachment and cancel the press. It must
	// be created out here: an effect does not track a derived that it creates itself.
	const disabled = $derived(Boolean(options().disabled));

	return (element) => {
		if (disabled) {
			// The key may still be down from the press that disabled this.
			return on(element, 'keydown', (event) => {
				if (isPressKey(element, event) && event.repeat) event.preventDefault();
			});
		}

		const view = element.ownerDocument.defaultView ?? window;
		const listeners = new AbortController();
		let state: PressState<Target> = { name: 'idle' };
		/** Listens outside the element while it is held, because the end can happen anywhere. */
		let hold: AbortController | undefined;
		let reportedPressed = false;
		let noClickTimer: ReturnType<typeof setTimeout> | undefined;
		let clickCause: ClickCause = 'browser:click';
		let touchEnd: TouchEvent | undefined;

		function send(signal: PressSignal<Target>) {
			const step = nextPress(machine, state, signal);
			if (!step) return;

			state = step.state;
			clearTimeout(noClickTimer);
			if (state.name === 'idle' || state.name === 'released') {
				hold?.abort();
				hold = undefined;
			} else {
				hold ??= listenForEnd();
			}
			if (state.name === 'released') {
				touchEnd = undefined;
				waitForClick();
			}

			// The state is final by now, so a handler can safely disable or remove the element. One that
			// throws does not stop the rest, or a start could be left without its end.
			const errors: unknown[] = [];
			const run = (handler: () => void) => {
				try {
					handler();
				} catch (error) {
					errors.push(error);
				}
			};
			for (const action of step.actions) {
				run(() => {
					if (action.type === 'pressstart') options().onpressstart?.(action);
					else if (action.type === 'pressend') options().onpressend?.(action);
					else options().onpress?.(action);
				});
			}
			run(reportPressed);
			if (errors.length > 0) throw errors[0];
		}

		function waitForClick() {
			const due = performance.now() + CLICK_WAIT;
			noClickTimer = setTimeout(() => {
				// A late timer means the page was busy, so the browser's click may still be queued.
				if (performance.now() - due > 50) waitForClick();
				else clickAfterTouch();
			}, CLICK_WAIT);
		}

		/** Clicks where the browser would not. The click event fires before this returns. */
		function makeClick(cause: ClickCause) {
			clickCause = cause;
			try {
				element.click();
			} finally {
				clickCause = 'browser:click';
			}
		}

		/**
		 * A touch gets no click after a long hold, after leaving and coming back, or with a second
		 * finger down. It was still released on the element, so click for it.
		 */
		function clickAfterTouch() {
			const prevented = touchEnd?.defaultPrevented;
			if (state.name === 'released' && state.input === 'touch' && !prevented) {
				makeClick('press:touch');
			}
			cancelRelease();
		}

		/** No click reached the element after the release, so it was not a press. */
		function cancelRelease() {
			if (state.name === 'released') {
				send({ type: 'cancel', cause: 'browser:no-click', event: undefined });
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

			/** The cause is made from the event name, so the two cannot disagree. */
			function cancelOn<Type extends 'pointercancel' | 'contextmenu' | 'dragstart' | 'blur'>(
				type: Type,
				applies: (event: WindowEventMap[Type]) => boolean = () => true
			) {
				view.addEventListener(
					type,
					(event) => {
						if (applies(event)) send({ type: 'cancel', cause: `browser:${type}`, event });
					},
					on
				);
			}

			view.addEventListener(
				'pointerup',
				(event) => {
					if (isHeldPointer(event)) sendPointer('pointerup', event);
				},
				on
			);
			cancelOn('pointercancel', isHeldPointer);
			view.addEventListener(
				'keyup',
				(event) => {
					if (state.name !== 'keyheld') return;
					if (event.key === state.key) {
						send({ type: 'keyup', event });
						if (!keysOf(element).native) makeClick('press:key');
					} else if (event.key === 'Meta') {
						// macOS sends no keyup for a key released while Command is down.
						send({ type: 'cancel', cause: 'browser:no-keyup', event });
					}
				},
				on
			);
			view.addEventListener(
				'contextmenu',
				() => {
					if ('pointerId' in state) blockClickOnRelease(state.pointerId);
				},
				on
			);
			cancelOn('contextmenu');
			// Safari sends no pointercancel when a drag starts.
			cancelOn('dragstart');
			cancelOn('blur', (event) => {
				const lostKeyFocus = state.name === 'keyheld' && event.target === element;
				return event.target === view || lostKeyFocus;
			});
			return controller;
		}

		/**
		 * Firefox still clicks when the pointer is let go after a context menu opened. Other browsers
		 * do not, so stop that click for `onclick` and native behaviour as well.
		 */
		function blockClickOnRelease(pointerId: number) {
			const controller = new AbortController();
			const on = { capture: true, signal: controller.signal };
			view.addEventListener('pointerdown', () => controller.abort(), on);
			view.addEventListener(
				'pointerup',
				(event) => {
					if (event.pointerId !== pointerId) return;
					view.addEventListener(
						'click',
						(click) => {
							if (!(click.target instanceof view.Node && element.contains(click.target))) return;
							click.preventDefault();
							click.stopImmediatePropagation();
						},
						on
					);
					// The click comes in the same task as the release.
					setTimeout(() => controller.abort());
				},
				on
			);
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

		// Svelte's `on` runs these in order with `onclick` and the like, which Svelte handles at the root.
		const untilDetached = { signal: listeners.signal };

		on(
			element,
			'pointerdown',
			(event) => {
				if (event.button !== 0 || !isPointerInput(event.pointerType)) return;
				if (element.matches(':disabled')) return;
				cancelRelease();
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
			untilDetached
		);
		for (const type of ['pointerleave', 'pointerenter'] as const) {
			on(
				element,
				type,
				(event) => {
					if (isHeldPointer(event)) sendPointer(type, event);
				},
				untilDetached
			);
		}

		on(
			element,
			'keydown',
			(event) => {
				if (!isPressKey(element, event) || event.defaultPrevented) return;
				const { native } = keysOf(element);
				// Stop the page from scrolling. Native controls handle this themselves.
				if (event.key === ' ' && !native) event.preventDefault();
				if (event.repeat) {
					// A held Enter would click again and again, even on an element focused by its first click.
					if (state.name !== 'keyheld') event.preventDefault();
					return;
				}
				// macOS sends no keyup for a key released while Command is down.
				if (event.key === ' ' && event.metaKey) return;
				cancelRelease();
				send({ type: 'keydown', event, currentTarget: element });
				if (event.key === 'Enter' && !native && state.name === 'keyheld') {
					makeClick('press:key');
				}
			},
			untilDetached
		);

		on(
			element,
			'click',
			(event) => {
				// Enter or `click()` while a pointer is down. Its own click may still come later.
				if ('pointerId' in state) send({ type: 'cancel', cause: 'press:other-click', event });
				send({ type: 'click', cause: clickCause, event, currentTarget: element });
			},
			untilDetached
		);

		view.addEventListener(
			'touchend',
			(event) => {
				if (state.name === 'released') touchEnd = event;
			},
			{ capture: true, passive: true, signal: listeners.signal }
		);
		view.addEventListener(
			'click',
			() => {
				if (state.name !== 'released') return;
				// The click came. If it is stopped or lands elsewhere, do not make another.
				clearTimeout(noClickTimer);
				noClickTimer = setTimeout(cancelRelease);
			},
			{ capture: true, signal: listeners.signal }
		);

		return () => {
			listeners.abort();
			send({ type: 'cancel', cause: 'app:disabled-or-removed', event: undefined });
		};
	};
}

/**
 * How long to wait for the click after a release. Mouse and key clicks come at once, but a touch
 * click can take 300 ms on a page that allows double-tap zoom.
 */
const CLICK_WAIT = 350;

const BOTH = ['Enter', ' '];

/** The keys that press an element, and whether the browser makes the click for them. */
function keysOf(element: HTMLElement): { native: boolean; keys: readonly string[] } {
	if (element.matches('a[href], area[href]')) return { native: true, keys: ['Enter'] };
	if (element.matches('input:is([type=checkbox], [type=radio])')) {
		return { native: true, keys: [' '] };
	}
	if (
		element.matches(
			'button, summary, input:is([type=button], [type=submit], [type=reset], [type=image], [type=file], [type=color])'
		)
	) {
		return { native: true, keys: BOTH };
	}
	// Keys type or choose here, so they are not presses.
	if (element.matches('input, textarea, select') || element.isContentEditable) {
		return { native: true, keys: [] };
	}
	return { native: false, keys: BOTH };
}

function isPressKey(element: HTMLElement, event: KeyboardEvent) {
	return event.target === element && keysOf(element).keys.includes(event.key);
}

function isPointerInput(type: unknown): type is 'mouse' | 'pen' | 'touch' {
	return type === 'mouse' || type === 'pen' || type === 'touch';
}
