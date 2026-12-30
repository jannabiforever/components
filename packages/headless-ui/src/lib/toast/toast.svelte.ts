import { createContext, tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { OpenDialog } from '../dialog/dialog.svelte.js';
import { getLayerStack } from '../layers/stack.svelte.js';
import {
	announceRules,
	closeRules,
	keyRules,
	timersRun,
	type Duration,
	type Durations,
	type FocusMove,
	type ShownKind,
	type ToastHotkey,
	type ToastKind
} from './rules.js';

export interface ToastText {
	title: string;
	description?: string | undefined;
}

export interface ToastAction {
	label: string;
	/** Runs after the toast has closed and given focus back, so it can open a dialog. */
	onclick: () => void;
}

/** With an action, `duration` is required: someone has to reach the button before it goes. */
export type ToastBody = ToastText &
	(
		| { action?: undefined; duration?: Duration | undefined }
		| { action: ToastAction; duration: Duration }
	);

export type ToastOptions = ToastBody & { kind?: ToastKind | undefined };

export interface PromiseMessages<Value> {
	loading: ToastText;
	success: (value: Value) => ToastBody;
	error: (reason: unknown) => ToastBody;
}

/** One toast, for the code that showed it. */
export interface ToastHandle {
	/** Replaces everything in it and starts its time again. Does nothing once it is closed. */
	update(options: ToastOptions): void;
	dismiss(): void;
}

/** What `Toast.use` returns. */
export interface Toaster {
	show(options: ToastOptions): ToastHandle;
	/**
	 * Shows a loading toast that turns into a success or an error. If it was closed by then, the
	 * outcome is shown anyway.
	 */
	promise<Value>(promise: Promise<Value>, messages: PromiseMessages<Value>): ToastHandle;
}

type Content = ToastText & { kind: ShownKind; action?: ToastAction | undefined };

interface ToasterOptions {
	durations: Durations;
	hotkey: ToastHotkey;
	limit: number;
}

/** `setTimeout` treats a longer time, or `Infinity`, as none at all. */
const LONGEST = 2 ** 31 - 1;
/** Screen readers miss text that is in a live region from the start, or that comes too soon. */
const ANNOUNCE_AFTER = 100;
const ANNOUNCE_FOR = 1000;

/** One open toast. */
export class OpenToast implements ToastHandle {
	readonly #toasts: Toasts;
	content: Content = $state.raw({ kind: 'default', title: '' });
	/** Undefined if it stays forever. A new object starts the time again. */
	time = $state.raw<{ left: number }>();
	/** Set by the provider while it is on screen. */
	element: HTMLElement | undefined;
	/** False while there is no room for it. */
	visible = false;

	constructor(toasts: Toasts) {
		this.#toasts = toasts;
	}

	update = (options: ToastOptions) => {
		if (this.#toasts.has(this)) this.#toasts.put(this, options);
	};

	dismiss = () => this.#toasts.remove(this);

	/** Closes it and runs its action. */
	act = () => {
		if (!this.#toasts.has(this)) return;
		const { action } = this.content;
		this.dismiss();
		action?.onclick();
	};
}

/** The toasts of one `Toast.Provider`. */
export class Toasts implements Toaster {
	readonly #stack = getLayerStack();
	readonly #options: () => ToasterOptions;
	/** Oldest first. Not state, for the reason given in `LayerStack`. */
	#open: readonly OpenToast[] = [];
	/** Newest first. For rendering. */
	shown = $state.raw<readonly OpenToast[]>([]);
	announcements = $state.raw<readonly { live: 'polite' | 'assertive'; text: string }[]>([]);
	/** The element around all toasts, set by the provider. */
	region: HTMLElement | undefined;
	pageHidden = $state(false);
	#pointerOver = $state(false);
	#focusInside = $state(false);
	/** What had focus before the toasts did. */
	#before: HTMLElement | undefined;

	constructor(options: () => ToasterOptions) {
		this.#options = options;
	}

	show = (options: ToastOptions): ToastHandle => this.put(new OpenToast(this), options);

	promise = <Value>(promise: Promise<Value>, messages: PromiseMessages<Value>): ToastHandle => {
		const toast = new OpenToast(this);
		const { title, description } = messages.loading;
		this.put(toast, { kind: 'loading', title, description, duration: 'forever' });
		void promise.then(
			(value) => this.put(toast, { ...messages.success(value), kind: 'success' }),
			(reason: unknown) => this.put(toast, { ...messages.error(reason), kind: 'error' })
		);
		return toast;
	};

	has(toast: OpenToast) {
		return this.#open.includes(toast);
	}

	/** Shows a toast, or replaces what is in it. */
	put(toast: OpenToast, options: ToastBody & { kind?: ShownKind | undefined }) {
		const { kind = 'default', title, description, action, duration } = options;
		const time =
			duration ?? (kind === 'loading' ? 'forever' : this.#options().durations[kind]);
		const hadFocus = this.#hasFocus(toast);
		const before = this.#before;
		toast.content = { kind, title, description, action };
		toast.time = time === 'forever' || time > LONGEST ? undefined : { left: time };
		if (!this.has(toast)) this.#open = [...this.#open, toast];
		this.#arrange();
		this.#announce(toast.content);
		if (hadFocus) {
			// The button that had focus may be gone now.
			void tick().then(() => {
				if (this.has(toast) && !this.#hasFocus(toast)) {
					this.#restoreFocus(before, () => this.#focus(toast));
				}
			});
		}
		return toast;
	}

	remove(toast: OpenToast) {
		if (!this.has(toast)) return;
		// Before it goes: a removed element loses focus without an event.
		if (this.#hasFocus(toast)) {
			const by = document.activeElement?.matches(':focus-visible') ? 'keyboard' : 'pointer';
			this.#moveFocus(closeRules[by], toast);
		}
		if (toast.element?.matches(':hover')) this.#pointerOver = false;
		this.#open = this.#open.filter((other) => other !== toast);
		toast.visible = false;
		this.#arrange();
	}

	/** The newest ones that fit. While someone is in the toasts, none is taken from under them. */
	#arrange() {
		const inUse = this.#pointerOver || this.#focusInside;
		const kept = inUse ? this.#open.filter((toast) => toast.visible) : [];
		let room = this.#options().limit - kept.length;
		for (const toast of this.#open.toReversed()) {
			if (!kept.includes(toast)) toast.visible = room-- > 0;
		}
		this.shown = this.#open.filter((toast) => toast.visible).toReversed();
	}

	#announce({ kind, title, description, action }: Content) {
		if (typeof document === 'undefined') return;
		// The key is part of it, because nothing else tells how to reach the button.
		const button = action && `${action.label} (${this.#options().hotkey})`;
		const text = [title, description, button].filter(Boolean).join('. ');
		const announcement = { live: announceRules[kind], text };
		setTimeout(() => {
			this.announcements = [...this.announcements, announcement];
			setTimeout(() => {
				this.announcements = this.announcements.filter((other) => other !== announcement);
			}, ANNOUNCE_FOR);
		}, ANNOUNCE_AFTER);
	}

	/** Runs the timer of a toast while it is on screen. */
	run =
		(toast: OpenToast): Attachment<HTMLElement> =>
		(element) => {
			toast.element = element;
			const { time } = toast;
			const running = timersRun({
				pointerOver: this.#pointerOver,
				focusInside: this.#focusInside,
				pageHidden: this.pageHidden,
				dialogOpen: this.#dialog !== undefined
			});
			if (!time || !running) return;
			const started = performance.now();
			const timer = setTimeout(toast.dismiss, time.left);
			return () => {
				clearTimeout(timer);
				time.left -= performance.now() - started;
			};
		};

	get #dialog() {
		return this.#stack.layers.findLast((layer) => layer instanceof OpenDialog);
	}

	/**
	 * Keeps the toasts above every layer. A modal dialog makes all that is outside it inert, even in
	 * the top layer, so they have to be inside the top one.
	 */
	mount(home: HTMLElement) {
		$effect(() => {
			void this.#stack.layers;
			// Once the dialog is shown, because the last one shown is on top.
			void tick().then(() => this.#place(home));
		});
		return () => this.region?.remove();
	}

	/** So that using a toast does not close the popovers under it. */
	ignorePressesOn(region: HTMLElement) {
		return this.#stack.ignorePressesOn(region);
	}

	#place(home: HTMLElement) {
		const { region } = this;
		if (!region) return;
		const parent = this.#dialog?.shell ?? home;
		const active = region.contains(document.activeElement) && document.activeElement;
		const before = this.#before;
		if (region.parentElement !== parent) {
			parent.append(region);
			this.#pointerOver = false;
		}
		region.hidePopover();
		region.showPopover();
		if (active instanceof HTMLElement) {
			this.#restoreFocus(before, () => active.focus());
		}
	}

	/** Focus was lost and comes from nowhere now, but should still go back to the same place. */
	#restoreFocus(before: HTMLElement | undefined, focus: () => void) {
		focus();
		this.#before = before;
	}

	#hasFocus(toast: OpenToast) {
		return toast.element?.contains(document.activeElement) ?? false;
	}

	#focus({ element }: OpenToast) {
		if (!element) return;
		// Only while it has focus, or a click on its text would take focus from the page.
		element.tabIndex = -1;
		element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true });
		element.focus();
	}

	#moveFocus(move: FocusMove, from?: OpenToast) {
		if (move === 'none') return;
		const index = from ? this.shown.indexOf(from) : -1;
		const next = this.shown[index + 1] ?? this.shown[index - 1];
		if (move !== 'back' && next) return this.#focus(next);
		this.#before?.focus();
		// It may be gone, disabled or under a dialog.
		const active = document.activeElement;
		if (active instanceof HTMLElement && this.region?.contains(active)) active.blur();
	}

	/** For the window. */
	onkeydown(event: KeyboardEvent) {
		const { key, defaultPrevented, repeat, altKey, ctrlKey, metaKey, shiftKey } = event;
		if (key !== this.#options().hotkey || altKey || ctrlKey || metaKey || shiftKey) return;
		if (defaultPrevented || repeat || this.shown.length === 0) return;
		event.preventDefault();
		this.#moveFocus(keyRules[this.#focusInside ? 'inside' : 'outside'].hotkey);
	}

	/** For the region, so that a dialog around it does not see an Escape that was used here. */
	onkeydowninside(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.defaultPrevented) return;
		event.preventDefault();
		if (!event.repeat) this.#moveFocus(keyRules.inside.Escape);
	}

	onpointer(over: boolean) {
		this.#pointerOver = over;
		if (!over) this.#arrange();
	}

	onfocusin({ relatedTarget: from }: FocusEvent) {
		if (from instanceof HTMLElement) {
			if (!this.region?.contains(from)) this.#before = from;
		} else if (!this.#focusInside) {
			this.#before = undefined;
		}
		this.#focusInside = true;
	}

	onfocusout() {
		// Later, because Chromium sends this while Svelte removes the element, when state cannot change.
		queueMicrotask(() => {
			// Also still inside when the window lost focus, not the toast.
			if (this.region?.contains(document.activeElement)) return;
			this.#focusInside = false;
			this.#arrange();
		});
	}
}

const [getToasts, setToasts] = createContext<Toasts>();
export { setToasts };

/** Call it while a component initialises, below a `Toast.Provider`. */
export const useToaster = (): Toaster => getToasts();
