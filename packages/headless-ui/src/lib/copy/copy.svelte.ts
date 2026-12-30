import { nextCopy, type CopySignal, type CopyState } from './rules.js';

export type CopyOptions = {
	/** How long `copied` and `failed` last, in milliseconds. 2000 unless you say otherwise. */
	showFor?: number | undefined;
};

export type Copy = {
	/** Reactive. Check `name` before reading `cause`, which only a failed copy has. */
	readonly state: CopyState;
	/** Call it straight from a press or click handler: browsers refuse a copy nobody asked for. */
	copy(text: string): void;
};

/** Copies text and tells how it went. Call it while a component is being set up. */
export function createCopy({ showFor = 2000 }: CopyOptions = {}): Copy {
	let state: CopyState = $state.raw({ name: 'idle' });
	let latest = 0;

	function send(signal: CopySignal) {
		state = nextCopy(state, signal) ?? state;
	}

	$effect(() => {
		if (state.name !== 'copied' && state.name !== 'failed') return;
		const timer = setTimeout(() => send({ type: 'copy:shown' }), showFor);
		return () => clearTimeout(timer);
	});

	return {
		get state() {
			return state;
		},
		copy(text) {
			const attempt = ++latest;
			const answer = (signal: CopySignal) => {
				if (attempt === latest) send(signal);
			};
			send({ type: 'app:copy' });
			// The DOM types say that this always exists, but it does not on plain http.
			const clipboard = navigator.clipboard as Clipboard | undefined;
			if (!clipboard) {
				answer({ type: 'browser:not-written', cause: 'browser:no-clipboard' });
				return;
			}
			clipboard.writeText(text).then(
				() => answer({ type: 'browser:written' }),
				() => answer({ type: 'browser:not-written', cause: 'browser:refused' })
			);
		}
	};
}
