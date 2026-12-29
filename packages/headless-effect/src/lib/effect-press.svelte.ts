import type { Press } from '@jannabiforever/headless-ui';
import { Cause, Effect } from 'effect';

/**
 * Handles a press by describing the work as an Effect.
 *
 * The error and requirement types are both `never`, so an Effect that can still fail, or still
 * needs a service, does not compile. Handle its errors and provide its services first.
 */
export type EffectPressHandler<Target extends Element = Element> = (
	press: Press<Target>
) => Effect.Effect<unknown, never, never>;

export interface EffectPress<Target extends Element = Element> {
	/** True from the press until the Effect has finished, including its cleanup. Reactive. */
	readonly pending: boolean;
	/** Pass this on as `onpress`, to `press` from headless-ui or to a component. Presses made while `pending` are ignored. */
	readonly onpress: (press: Press<Target>) => void;
	/** Interrupts the running Effect, if there is one. */
	readonly cancel: () => void;
}

/**
 * Runs an Effect on each press, one at a time, and interrupts it when the component is destroyed.
 * Wrap work that must outlive the component in `Effect.uninterruptible`.
 *
 * To stop a native action, such as submitting a form, call `press.event.preventDefault()` before
 * the first asynchronous step. Presses ignored while that Effect runs are stopped too.
 *
 * Call it while a component initialises, like any other rune-based helper. A defect (an
 * unexpected throw) goes to `reportError`, the same as a throw in a DOM event handler.
 *
 * ```svelte
 * <script lang="ts">
 *   const save = effectPress(() =>
 *     saveDraft.pipe(Effect.catchTag('Offline', () => showOfflineNotice))
 *   );
 * </script>
 *
 * <button {@attach press(() => ({ onpress: save.onpress }))} aria-busy={save.pending}>Save</button>
 * ```
 */
export function effectPress<Target extends Element = Element>(
	handler: EffectPressHandler<Target>
): EffectPress<Target> {
	let pending = $state(false);
	let destroyed = false;
	/** Whether the running press stopped the native action, such as submitting a form. */
	let prevented = false;
	let interrupt: (() => void) | undefined;

	function cancel() {
		interrupt?.();
	}

	$effect(() => () => {
		destroyed = true;
		cancel();
	});

	return {
		get pending() {
			return pending;
		},
		cancel,
		onpress(press) {
			if (pending || destroyed) {
				// An ignored press must not submit the form that the running one stopped.
				if (pending && prevented) press.event.preventDefault();
				return;
			}
			// Set before running, because the Effect may finish synchronously.
			pending = true;
			// `suspend` turns a throw in `handler` itself into a defect.
			interrupt = Effect.runCallback(
				Effect.suspend(() => handler(press)),
				{
					onExit(exit) {
						pending = false;
						if (exit._tag === 'Failure' && !Cause.hasInterruptsOnly(exit.cause)) {
							reportError(Cause.squash(exit.cause));
						}
					}
				}
			);
			prevented = press.event.defaultPrevented;
		}
	};
}
