// What a press and the rest do in each state. `effectPress` runs these tables, and
// `tests/rules.spec.ts` writes RULES.md from them.

/**
 * What a press does while an earlier one is still running.
 *
 * - `'ignore'` drops the new press. For work that must not run twice, such as saving.
 * - `'restart'` interrupts the earlier Effect and starts again. For work where only the latest
 *   counts, such as refreshing. The new Effect does not wait for the earlier one's cleanup, and an
 *   uninterruptible one keeps running next to it.
 */
export type WhilePending = 'ignore' | 'restart';

export type EffectPressState = 'idle' | 'pending' | 'destroyed';

export type EffectPressSignal =
	| `user:press-${WhilePending}`
	| 'app:cancel'
	/** The last Effect has finished, including its cleanup. */
	| 'effect:finished'
	| 'app:destroyed';

export type EffectPressAction =
	| 'run'
	/** Interrupt what runs, without waiting for its cleanup, and run. */
	| 'interrupt-and-run'
	| 'interrupt'
	/** Nothing runs. If the running press stopped the native action, this one stops it too. */
	| 'drop-press'
	| 'nothing'
	| 'cannot-happen';

export interface EffectPressRule {
	readonly to: EffectPressState;
	readonly action: EffectPressAction;
}

export const effectPressRules = {
	idle: {
		'user:press-ignore': { to: 'pending', action: 'run' },
		'user:press-restart': { to: 'pending', action: 'run' },
		'app:cancel': { to: 'idle', action: 'nothing' },
		'effect:finished': { to: 'idle', action: 'cannot-happen' },
		'app:destroyed': { to: 'destroyed', action: 'nothing' }
	},
	pending: {
		'user:press-ignore': { to: 'pending', action: 'drop-press' },
		'user:press-restart': { to: 'pending', action: 'interrupt-and-run' },
		// Pending until the cleanup is done too.
		'app:cancel': { to: 'pending', action: 'interrupt' },
		'effect:finished': { to: 'idle', action: 'nothing' },
		'app:destroyed': { to: 'destroyed', action: 'interrupt' }
	},
	destroyed: {
		'user:press-ignore': { to: 'destroyed', action: 'nothing' },
		'user:press-restart': { to: 'destroyed', action: 'nothing' },
		'app:cancel': { to: 'destroyed', action: 'interrupt' },
		'effect:finished': { to: 'destroyed', action: 'nothing' },
		'app:destroyed': { to: 'destroyed', action: 'cannot-happen' }
	}
} as const satisfies Record<EffectPressState, Record<EffectPressSignal, EffectPressRule>>;
