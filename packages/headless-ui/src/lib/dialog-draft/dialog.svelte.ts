import { getContext, onDestroy, setContext, type Snippet } from 'svelte';

type Args<Data> = [Data] extends [void] ? [] : [data: Data];
export type DialogBody<Data, Result> = Snippet<[data: Data, close: (result: Result) => void]>;

/** One registered dialog. Its two types flow into both `open` and the content. */
export class DialogHandle<Data, Result> {
	body = $state.raw<DialogBody<Data, Result>>();
	readonly #provider: DialogProviderState;
	constructor(provider: DialogProviderState) {
		this.#provider = provider;
	}
	/** Resolves with the result, or `undefined` if it was dismissed. */
	open(...args: Args<Data>): Promise<Result | undefined> {
		return new Promise((resolve) => this.#provider.show(this, args[0] as Data, resolve));
	}
}

type Current = {
	handle: DialogHandle<any, any>;
	data: unknown;
	settle: (result: any) => void;
};

/** Holds the only slot. */
export class DialogProviderState {
	current = $state.raw<Current>();
	show<D, R>(handle: DialogHandle<D, R>, data: D, resolve: (r: R | undefined) => void) {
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

const key = Symbol('dialog');
export const provideDialogs = () => setContext(key, new DialogProviderState());

export function useDialog<Data = void, Result = void>(): DialogHandle<Data, Result> {
	const provider = getContext<DialogProviderState | undefined>(key);
	if (!provider) throw new Error('useDialog needs a Dialog.Provider above it');
	const handle = new DialogHandle<Data, Result>(provider);
	onDestroy(() => {
		if (provider.current?.handle === handle) provider.dismiss();
	});
	return handle;
}
