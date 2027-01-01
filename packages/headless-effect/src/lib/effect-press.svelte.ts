import type { Press } from '@jannabiforever/headless-ui';
import { Cause, Effect, type Fiber } from 'effect';
import {
	effectPressRules,
	type EffectPressAction,
	type EffectPressSignal,
	type EffectPressState,
	type WhilePending
} from './rules.js';

/**
 * Handles a press by describing the work as an Effect.
 *
 * The error and requirement types are both `never`, so an Effect that can still fail, or still
 * needs a service, does not compile. Handle its errors and provide its services first.
 */
export type EffectPressHandler<Target extends Element = Element> = (
	press: Press<Target>
) => Effect.Effect<unknown, never, never>;

export interface EffectPressOptions<Target extends Element = Element> {
	/** Has no default, so that every use says what a second press does. */
	readonly whilePending: WhilePending;
	readonly run: EffectPressHandler<Target>;
}

export interface EffectPress<Target extends Element = Element> {
	/** True from the press until every Effect has finished, including its cleanup. Reactive. */
	readonly pending: boolean;
	/** Pass this on as `onpress`, to `press` from headless-ui or to a component. */
	readonly onpress: (press: Press<Target>) => void;
	/** Interrupts whatever is running. */
	readonly cancel: () => void;
}

interface Run {
	/** Unknown until the synchronous part of the Effect has run. */
	fiber?: Fiber.Fiber<unknown>;
	cancelled: boolean;
}

/**
 * Runs an Effect on each press, and interrupts it when the component is destroyed. Wrap work that
 * must outlive the component in `Effect.uninterruptible`.
 *
 * To stop a native action, such as submitting a form, call `press.event.preventDefault()` before
 * the first asynchronous step. Presses ignored while that Effect runs are stopped too.
 *
 * Call it while a component initialises, like any other rune-based helper. A defect (an
 * unexpected throw) goes to `reportError`, the same as a throw in a DOM event handler.
 *
 * ```svelte
 * <script lang="ts">
 *   const save = effectPress({
 *     whilePending: 'ignore',
 *     run: () => saveDraft.pipe(Effect.catchTag('Offline', () => showOfflineNotice))
 *   });
 * </script>
 *
 * <button {@attach press(() => ({ onpress: save.onpress }))} aria-busy={save.pending}>Save</button>
 * ```
 */
export function effectPress<Target extends Element = Element>({
	whilePending,
	run
}: EffectPressOptions<Target>): EffectPress<Target> {
	/** Runs that have not finished. More than one while a restarted run cleans up. */
	let unfinished = $state(0);
	const runs = new Set<Run>();
	/** Not reactive: `pending` is what the page can show. */
	let state: EffectPressState = 'idle';
	/** Whether the running press stopped the native action, such as submitting a form. */
	let prevented = false;

	/** Moves to the next state, and says what to do. */
	function send(signal: EffectPressSignal): EffectPressAction {
		const rule = effectPressRules[state][signal];
		state = rule.to;
		return rule.action;
	}

	function interrupt() {
		for (const current of runs) {
			current.cancelled = true;
			current.fiber?.interruptUnsafe();
		}
	}

	function start(press: Press<Target>) {
		const current: Run = { cancelled: false };
		runs.add(current);
		// `suspend` turns a throw in `run` itself into a defect.
		const fiber = Effect.runFork(Effect.suspend(() => run(press)));
		prevented = press.event.defaultPrevented;
		current.fiber = fiber;
		fiber.addObserver((exit) => {
			runs.delete(current);
			unfinished--;
			if (unfinished === 0) send('effect:finished');
			if (exit._tag === 'Failure' && !Cause.hasInterruptsOnly(exit.cause)) {
				reportError(Cause.squash(exit.cause));
			}
		});
		// The synchronous part of the Effect may have cancelled it, before the fiber was known.
		if (current.cancelled) fiber.interruptUnsafe();
	}

	$effect(() => () => {
		if (send('app:destroyed') === 'interrupt') interrupt();
	});

	return {
		get pending() {
			return unfinished > 0;
		},
		cancel() {
			if (send('app:cancel') === 'interrupt') interrupt();
		},
		onpress(press) {
			const action = send(`user:press-${whilePending}`);
			if (action === 'run' || action === 'interrupt-and-run') {
				// Counted first, because both the old and the new Effect may finish synchronously.
				unfinished++;
				if (action === 'interrupt-and-run') interrupt();
				start(press);
			} else if (action === 'drop-press' && prevented) {
				// It must not submit the form that the running press stopped.
				press.event.preventDefault();
			}
		}
	};
}
