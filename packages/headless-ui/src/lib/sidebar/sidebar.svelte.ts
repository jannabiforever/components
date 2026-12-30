import { createContext, onDestroy, untrack } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import { MediaQuery } from 'svelte/reactivity';
import { useDialog, type DialogAttributes, type DialogHandle } from '../dialog/dialog.svelte.js';
import type { CloseOrStay } from '../dialog/outside.js';
import { getLayerStack } from '../layers/stack.svelte.js';
import { press } from '../press.svelte.js';
import { nextSidebar, type SidebarCause, type SidebarState, type WideView } from './rules.js';
import { matchesShortcut, type SidebarShortcut } from './shortcut.js';

/** What is left of it on a wide screen when it is collapsed: nothing, or a strip of icons. */
export type SidebarCollapse = 'offcanvas' | 'icon';

export type SidebarOptions = {
	/** What screen readers call it, such as "Main". */
	label: string;
	/** `navigation` by default. Use `complementary` if it holds something other than links. */
	role?: 'navigation' | 'complementary' | undefined;
	collapse: SidebarCollapse;
	/** Shows and hides it from anywhere in the page. `null` for none. */
	shortcut: SidebarShortcut | null;
	/** What following a link in the sheet does to the sheet. */
	follow: CloseOrStay;
	/** The media query for a narrow screen, where it is a sheet. Read once. */
	narrow: string;
	/** The view at the start on a wide screen. `expanded` by default. */
	view?: WideView | undefined;
	/**
	 * Runs when the user or the browser changed it, not when the app did. To remember the view, save
	 * `state.view` while `state.screen` is `wide`, and give it back as `view`.
	 */
	onstatechange?: ((state: SidebarState, cause: UserOrBrowserCause) => void) | undefined;
};

export type UserOrBrowserCause = Exclude<SidebarCause, `app:${string}`>;

/** Made by `Sidebar.Provider`. Get it with `Sidebar.use()`. */
export class SidebarHandle {
	/** For the sheet on a narrow screen. Its place in the layer stack decides whether it is open. */
	readonly sheet: DialogHandle<void, void>;
	#wide: WideView;
	readonly #id: string;
	readonly #options: () => SidebarOptions;
	readonly #narrow: MediaQuery;
	readonly #stack = getLayerStack();
	#opening: { closedBy: SidebarCause } | undefined;
	#destroyed = false;
	// Made once, because a new attachment would end a press that is under way.
	readonly #triggerKey = createAttachmentKey();
	readonly #railKey = createAttachmentKey();
	readonly #pressTrigger = press<HTMLButtonElement>(() => ({
		onpress: () => this.#send('user:trigger')
	}));
	readonly #pressRail = press<HTMLButtonElement>(() => ({
		onpress: () => this.#send('user:rail')
	}));

	constructor(id: string, options: () => SidebarOptions) {
		this.#id = id;
		this.#options = options;
		this.#wide = $state(untrack(() => options().view ?? 'expanded'));
		// Without a screen, as on the server, it is wide.
		this.#narrow = new MediaQuery(
			untrack(() => options().narrow),
			false
		);
		// Before the dialog's own cleanup, which closes the sheet.
		onDestroy(() => (this.#destroyed = true));
		this.sheet = useDialog();

		let before = untrack(() => this.#narrow.current);
		$effect(() => {
			const now = this.#narrow.current;
			if (now === before) return;
			before = now;
			untrack(() => this.#resized(now ? 'browser:narrow' : 'browser:widen'));
		});
	}

	get state(): SidebarState {
		return this.#narrow.current
			? { screen: 'narrow', view: this.sheet.current ? 'open' : 'closed', wide: this.#wide }
			: { screen: 'wide', view: this.#wide };
	}

	/** Expanded, or open in its sheet. */
	get shown() {
		const { view } = this.state;
		return view === 'expanded' || view === 'open';
	}

	get collapse() {
		return this.#options().collapse;
	}

	toggle = () => this.#send('app:toggle');
	show = () => this.#send('app:show');
	hide = () => this.#send('app:hide');

	#send(cause: SidebarCause) {
		const next = nextSidebar(this.state, cause);
		if (!next) return;
		if (next.screen === 'wide') {
			this.#wide = next.view;
			this.#report(next, cause);
		} else if (next.view === 'open') {
			this.#openSheet(cause);
		} else {
			this.#closeSheet(cause);
		}
	}

	#openSheet(cause: SidebarCause) {
		// One for each opening. Nothing sets it when the dialog rules close the sheet.
		const opening: { closedBy: SidebarCause } = { closedBy: 'user:dismiss' };
		this.#opening = opening;
		const closed = this.sheet.open();
		this.#report(this.state, cause);
		void closed.then(() => {
			// A wider screen is reported by `#resized`, whether or not the sheet was open.
			if (this.#destroyed || opening.closedBy === 'browser:widen') return;
			this.#report({ screen: 'narrow', view: 'closed', wide: this.#wide }, opening.closedBy);
		});
	}

	#closeSheet(cause: SidebarCause) {
		if (this.#opening) this.#opening.closedBy = cause;
		this.sheet.dismiss();
	}

	#resized(cause: 'browser:narrow' | 'browser:widen') {
		if (cause === 'browser:widen') this.#closeSheet(cause);
		this.#report(this.state, cause);
	}

	#report(state: SidebarState, cause: SidebarCause) {
		if (cause !== 'app:toggle' && cause !== 'app:show' && cause !== 'app:hide') {
			this.#options().onstatechange?.(state, cause);
		}
	}

	/** For the window. */
	onkeydown(event: KeyboardEvent) {
		const { shortcut } = this.#options();
		if (!shortcut || event.defaultPrevented || !matchesShortcut(event, shortcut)) return;
		// In a rich text editor the same keys can mean bold.
		if (event.target instanceof HTMLElement && event.target.isContentEditable) return;
		// Under another dialog the page cannot be used, and that includes this.
		const top = this.#stack.layers.at(-1);
		if (top?.kind === 'dialog' && top !== this.sheet.current) return;
		event.preventDefault();
		if (!event.repeat) this.#send('user:shortcut');
	}

	#follow(event: MouseEvent) {
		const link = event.target instanceof Element && event.target.closest('a[href]');
		const elsewhere = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
		if (!link || elsewhere || event.defaultPrevented || this.#options().follow === 'stay') return;
		if (link.getAttribute('target') === '_blank') return;
		// Later, so that the link is still in the page when the browser or a router follows it.
		setTimeout(() => {
			if (!this.#destroyed) this.#send('user:follow');
		});
	}

	/** Spread it on a `<button>` that shows and hides the sidebar, or a component that makes one. */
	get trigger() {
		const { screen } = this.state;
		return {
			type: 'button',
			'aria-expanded': this.shown,
			// The sheet is not in the page while it is closed.
			'aria-controls': screen === 'wide' ? this.#id : undefined,
			[this.#triggerKey]: this.#pressTrigger
		} satisfies HTMLButtonAttributes;
	}

	/**
	 * Spread it on a thin `<button>` along the edge, for the mouse. Tab skips it, because the trigger
	 * does the same.
	 */
	get rail() {
		return {
			type: 'button',
			tabindex: -1,
			'aria-expanded': this.shown,
			'aria-controls': this.#id,
			[this.#railKey]: this.#pressRail
		} satisfies HTMLButtonAttributes;
	}

	/** Spread it on the element beside the page. Render that only while the screen is wide. */
	get panel() {
		const { label, role = 'navigation', collapse } = this.#options();
		return {
			id: this.#id,
			role,
			'aria-label': label,
			// Off the screen, so Tab and screen readers must not find it either.
			inert: this.#wide === 'collapsed' && collapse === 'offcanvas'
		} satisfies HTMLAttributes<HTMLElement>;
	}

	/** Spread it on a `Sheet.Content`. Keep that mounted at every width. */
	get overlay() {
		return {
			of: this.sheet,
			'aria-label': this.#options().label,
			onclick: (event: MouseEvent) => this.#follow(event)
		} satisfies DialogAttributes & { of: DialogHandle<void, void> };
	}
}

/** The sidebar of the `Sidebar.Provider` above. Call it while a component initialises. */
export const [useSidebar, setSidebar] = createContext<SidebarHandle>();
