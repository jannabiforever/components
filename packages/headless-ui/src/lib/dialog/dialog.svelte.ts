import { createContext, onDestroy } from 'svelte';

type Args<Data> = [Data] extends [void] ? [] : [data: Data];

/** The open dialog. There is at most one. */
type Current = {
	readonly handle: DialogHandle<any, any>;
	readonly data: unknown;
	readonly settle: (result: any) => void;
};

/** Shared by everything under one `Dialog.Provider`. */
export class DialogProvider {
	current = $state.raw<Current>();
	shell = $state.raw<HTMLDialogElement>();

	show(handle: Current['handle'], data: unknown, resolve: (result: any) => void) {
		this.dismiss();
		const entry: Current = {
			handle,
			data,
			settle: (result) => {
				if (this.current === entry) this.current = undefined;
				resolve(result);
			}
		};
		this.current = entry;
	}

	dismiss() {
		this.current?.settle(undefined);
	}
}

const [getDialogProvider, setDialogProvider, hasDialogProvider] = createContext<DialogProvider>();
export { getDialogProvider };

/** Lives as long as the calling component. A second one below it would allow two open dialogs. */
export function provideDialogs() {
	if (hasDialogProvider()) throw new Error('There is already a Dialog.Provider above this one');
	return setDialogProvider(new DialogProvider());
}

/**
 * One registered dialog. Its two types reach both `open` and the content.
 *
 * It lives exactly as long as the component that created it. Every promise from `open` settles by
 * the time that component is destroyed, so awaiting one can never hang.
 */
export class DialogHandle<Data, Result> {
	readonly #provider = getDialogProvider();
	#mounted = false;
	#destroyed = false;

	constructor() {
		onDestroy(() => {
			this.#destroyed = true;
			this.#dismiss();
		});
	}

	/** Set only while this dialog is the open one. */
	get current() {
		const current = this.#provider.current;
		if (current?.handle !== this) return undefined;
		// Only this handle's `open` can have stored it, so the types are the ones given here.
		return current as { readonly data: Data; readonly settle: (result: Result) => void };
	}

	/** Called by `Dialog.Content` when it mounts. Returns what to run when it unmounts. */
	mount() {
		if (this.#mounted) throw new Error('This dialog already has a Dialog.Content');
		this.#mounted = true;
		return () => {
			this.#mounted = false;
			this.#dismiss();
		};
	}

	/**
	 * Resolves with the result, or `undefined` if it was dismissed. After its component is destroyed,
	 * for example when a request finishes late, it resolves with `undefined` and shows nothing.
	 */
	async open(...args: Args<Data>): Promise<Result | undefined> {
		if (this.#destroyed) return undefined;
		if (!this.#mounted) throw new Error('This dialog has no mounted Dialog.Content to show');
		return new Promise((resolve) => this.#provider.show(this, args[0], resolve));
	}

	#dismiss() {
		if (this.#provider.current?.handle === this) this.#provider.dismiss();
	}
}

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function useDialog<Data = void, Result = void>() {
	return new DialogHandle<Data, Result>();
}
