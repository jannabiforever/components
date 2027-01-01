import { createContext, onDestroy } from 'svelte';
import type { HTMLDialogAttributes } from 'svelte/elements';
import type { DialogClosing, DismissCause } from '../layers/close-rules.js';
import { getLayerOwner, getLayerStack, type DialogLayer } from '../layers/stack.svelte.js';

type Args<Data> = [Data] extends [void] ? [] : [data: Data];

/**
 * What `Dialog.Content` puts on the `<dialog>` element. Opening and closing belong to the layer
 * stack, so the attributes and events that would bypass it are left out.
 */
export type DialogAttributes = Omit<
	HTMLDialogAttributes,
	'children' | 'open' | 'closedby' | 'oncancel' | 'onclose' | 'bind:open'
>;

export interface DialogOptions<Result> {
	/**
	 * Runs once for each time it was open, however it closed, after `open` has its answer. Only the
	 * cause `app:result` comes with a `result`.
	 */
	readonly onclose?: ((closing: DialogClosing<Result>) => void) | undefined;
}

/** One open dialog. */
export class OpenDialog<Data = any, Result = any> implements DialogLayer {
	readonly kind = 'dialog';
	readonly outsideClick = 'stay';
	/** The element that shows it, set by the provider. */
	shell = $state.raw<HTMLDialogElement>();

	constructor(
		readonly handle: DialogHandle<Data, Result>,
		readonly data: Data,
		readonly closed: (closing: DialogClosing<Result>) => void
	) {}

	contains(target: EventTarget | null) {
		return target instanceof Node && !!this.shell?.contains(target);
	}

	hide() {
		// Closing, rather than only removing the element, gives focus back.
		this.shell?.close();
	}
}

/**
 * One registered dialog. Its two types reach both `open` and the content.
 *
 * It lives exactly as long as the component that created it. Every promise from `open` settles by
 * the time that component is destroyed, so awaiting one can never hang.
 */
export class DialogHandle<Data, Result> {
	readonly #stack = getLayerStack();
	readonly #owner = getLayerOwner();
	/** From `Dialog.Content`. */
	attributes: () => DialogAttributes = () => ({});
	/** The ids of the title and description, while they are rendered. */
	labelledby = $state.raw<string>();
	describedby = $state.raw<string>();
	/** The last one opened. It may be closed already. */
	#latest: OpenDialog<Data, Result> | undefined;
	#mounted = false;
	#destroyed = false;

	constructor(readonly options: DialogOptions<Result> = {}) {
		onDestroy(() => {
			this.#destroyed = true;
			this.dismissFor('app:removed');
		});
	}

	/** Set only while this dialog is open. */
	get current() {
		// Only this handle's `open` can have added it, so the types are the ones given here.
		return this.#stack.layers.find(
			(layer) => layer instanceof OpenDialog && layer.handle === this
		) as OpenDialog<Data, Result> | undefined;
	}

	/** Called by `Dialog.Content` when it mounts. Returns what to run when it unmounts. */
	mount(attributes: () => DialogAttributes) {
		if (this.#mounted) throw new Error('This dialog already has a Dialog.Content');
		this.#mounted = true;
		this.attributes = attributes;
		return () => {
			this.#mounted = false;
			this.dismissFor('app:removed');
		};
	}

	/**
	 * Shows the dialog above any layers that are open. If it is open already, that showing is
	 * dismissed first.
	 *
	 * Resolves with the result, or `undefined` if it was dismissed. After its component is destroyed,
	 * for example when a request finishes late, it resolves with `undefined` and shows nothing.
	 */
	async open(...args: Args<Data>): Promise<Result | undefined> {
		if (this.#destroyed) return undefined;
		if (!this.#mounted) throw new Error('This dialog has no mounted Dialog.Content to show');
		this.dismissFor('app:reopen');
		return new Promise((resolve) => {
			this.#latest = new OpenDialog(this, args[0] as Data, (closing) => {
				resolve(closing.cause === 'app:result' ? closing.result : undefined);
				this.options.onclose?.(closing);
			});
			this.#stack.open(this.#latest, this.#owner());
		});
	}

	/** Closes the dialog with a result. */
	settle = (result: Result) => this.#close({ cause: 'app:result', result });

	/** Closes the dialog without a result. */
	dismiss = () => this.dismissFor('app:close');

	/** For the parts of a dialog, which know why it closes. Apps use `dismiss`. */
	dismissFor(cause: DismissCause) {
		this.#close({ cause });
	}

	#close(closing: DialogClosing<Result>) {
		if (this.#latest) this.#stack.close(this.#latest, closing);
	}
}

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function useDialog<Data = void, Result = void>(options?: DialogOptions<Result>) {
	return new DialogHandle<Data, Result>(options);
}

/** The dialog that a `Dialog.Title`, `Dialog.Description` or `Dialog.Close` is inside. */
export const [getContentDialog, setContentDialog] = createContext<DialogHandle<any, any>>();
