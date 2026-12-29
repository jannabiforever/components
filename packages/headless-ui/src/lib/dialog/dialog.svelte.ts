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

export const [getDialogProvider, setDialogProvider] = createContext<DialogProvider>();

/** One registered dialog. Its two types reach both `open` and the content. */
export class DialogHandle<Data, Result> {
	readonly #provider = getDialogProvider();

	constructor() {
		onDestroy(() => {
			if (this.current) this.#provider.dismiss();
		});
	}

	/** Set only while this dialog is the open one. */
	get current() {
		const current = this.#provider.current;
		if (current?.handle !== this) return undefined;
		// Only this handle's `open` can have stored it, so the types are the ones given here.
		return current as { readonly data: Data; readonly settle: (result: Result) => void };
	}

	/** Resolves with the result, or `undefined` if it was dismissed. */
	open(...args: Args<Data>): Promise<Result | undefined> {
		return new Promise((resolve) => this.#provider.show(this, args[0], resolve));
	}
}

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function useDialog<Data = void, Result = void>() {
	return new DialogHandle<Data, Result>();
}
