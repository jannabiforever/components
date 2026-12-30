import { createContext, onDestroy } from 'svelte';
import type { HTMLDialogAttributes } from 'svelte/elements';
import { getLayerOwner, getLayerStack, type Layer } from '../layers/stack.svelte.js';

type Args<Data> = [Data] extends [void] ? [] : [data: Data];

/**
 * What `Dialog.Content` puts on the `<dialog>` element. Opening and closing belong to the layer
 * stack, so the attributes and events that would bypass it are left out.
 */
export type DialogAttributes = Omit<
	HTMLDialogAttributes,
	'children' | 'open' | 'closedby' | 'oncancel' | 'onclose' | 'bind:open'
>;

/** One open dialog. */
export class OpenDialog<Data = any, Result = any> implements Layer {
	readonly kind = 'dialog';
	readonly outsideClick = 'stay';
	/** The element that shows it, set by the provider. */
	shell = $state.raw<HTMLDialogElement>();

	constructor(
		readonly handle: DialogHandle<Data, Result>,
		readonly data: Data,
		readonly closed: (result: Result | undefined) => void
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

	constructor() {
		onDestroy(() => {
			this.#destroyed = true;
			this.#close();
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
			this.#close();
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
		this.#close();
		return new Promise((resolve) => {
			this.#latest = new OpenDialog(this, args[0] as Data, resolve);
			this.#stack.open(this.#latest, this.#owner());
		});
	}

	/** Closes the dialog with a result. */
	settle = (result: Result) => this.#close(result);

	/** Closes the dialog without a result. */
	dismiss = () => this.#close();

	#close(result?: Result) {
		if (this.#latest) this.#stack.close(this.#latest, result);
	}
}

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function useDialog<Data = void, Result = void>() {
	return new DialogHandle<Data, Result>();
}

/** The dialog that a `Dialog.Title`, `Dialog.Description` or `Dialog.Close` is inside. */
export const [getContentDialog, setContentDialog] = createContext<DialogHandle<any, any>>();
