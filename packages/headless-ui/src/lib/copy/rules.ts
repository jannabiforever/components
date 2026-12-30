/**
 * The rules of a copy to the clipboard. `copyRules` is what runs. RULES.md in this folder is
 * written by running it.
 */

/** Why nothing was copied. The browser reports neither in a way that is easy to notice. */
export type CopyFailure =
	/** There is no `navigator.clipboard`, as on a page served over plain http. */
	| 'browser:no-clipboard'
	/** The browser said no: the page was not focused, or lacks the permission. */
	| 'browser:refused';

export type CopyStates = {
	idle: { readonly name: 'idle' };
	/** Waiting for the browser, which may be asking the user for permission. */
	writing: { readonly name: 'writing' };
	copied: { readonly name: 'copied' };
	failed: { readonly name: 'failed'; readonly cause: CopyFailure };
};
export type CopyStateName = keyof CopyStates;
export type CopyState = CopyStates[CopyStateName];

export type CopySignals = {
	'app:copy': { readonly type: 'app:copy' };
	'browser:written': { readonly type: 'browser:written' };
	'browser:not-written': { readonly type: 'browser:not-written'; readonly cause: CopyFailure };
	/** The result has been shown for long enough. */
	'copy:shown': { readonly type: 'copy:shown' };
};
export type CopySignalType = keyof CopySignals;
export type CopySignal = CopySignals[CopySignalType];

/** The state after each signal. `null` means that the signal does nothing. */
export type CopyRules = {
	idle: {
		'app:copy': 'writing';
		'browser:written': null;
		'browser:not-written': null;
		'copy:shown': null;
	};
	writing: {
		/** Starts again. The answer to the earlier write is ignored. */
		'app:copy': 'writing';
		'browser:written': 'copied';
		'browser:not-written': 'failed';
		'copy:shown': null;
	};
	copied: {
		'app:copy': 'writing';
		'browser:written': null;
		'browser:not-written': null;
		'copy:shown': 'idle';
	};
	failed: {
		'app:copy': 'writing';
		'browser:written': null;
		'browser:not-written': null;
		'copy:shown': 'idle';
	};
};

export const copyRules: CopyRules = {
	idle: {
		'app:copy': 'writing',
		'browser:written': null,
		'browser:not-written': null,
		'copy:shown': null
	},
	writing: {
		'app:copy': 'writing',
		'browser:written': 'copied',
		'browser:not-written': 'failed',
		'copy:shown': null
	},
	copied: {
		'app:copy': 'writing',
		'browser:written': null,
		'browser:not-written': null,
		'copy:shown': 'idle'
	},
	failed: {
		'app:copy': 'writing',
		'browser:written': null,
		'browser:not-written': null,
		'copy:shown': 'idle'
	}
};

/** The state after a signal, or `null` if the signal does nothing. */
export function nextCopy(state: CopyState, signal: CopySignal): CopyState | null {
	const name = copyRules[state.name][signal.type];
	if (name === null) return null;
	if (name !== 'failed') return { name };
	// Only this signal leads to `failed`, and it brings the cause.
	return signal.type === 'browser:not-written' ? { name, cause: signal.cause } : null;
}
