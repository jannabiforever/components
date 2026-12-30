/**
 * The rules of a sidebar: what shows and hides it. `sidebarRules` is what runs. RULES.md in this
 * folder is written by running it.
 */

/** Beside the page, on a wide screen. */
export type WideView = 'expanded' | 'collapsed';
/** In a sheet over the page, on a narrow screen. */
export type SheetView = 'open' | 'closed';
export type SidebarView = WideView | SheetView;

/** A sheet on a wide screen, or a collapsed one on a narrow screen, cannot be written. */
export type SidebarState =
	| { readonly screen: 'wide'; readonly view: WideView }
	| {
			readonly screen: 'narrow';
			readonly view: SheetView;
			/** What it goes back to when the screen is wide again. */
			readonly wide: WideView;
	  };

/** Why it changed. The part before the colon is who did it. */
export type SidebarCause =
	| 'user:trigger'
	| 'user:rail'
	| 'user:shortcut'
	/** Escape, a click outside, or a close button in the sheet. The dialog rules decide which. */
	| 'user:dismiss'
	/** A link in the sheet was followed. */
	| 'user:follow'
	/** The window was resized, zoomed or turned. */
	| 'browser:widen'
	| 'browser:narrow'
	| 'app:toggle'
	| 'app:show'
	| 'app:hide';

type Rule<Toggled, Shown, Hidden> = {
	'user:trigger': Toggled;
	'user:shortcut': Toggled;
	'app:toggle': Toggled;
	'app:show': Shown;
	'app:hide': Hidden;
};

/** The view after each signal. `null` means that the signal does nothing. */
export type SidebarRules = {
	expanded: Rule<'collapsed', null, 'collapsed'> & {
		'user:rail': 'collapsed';
		'user:dismiss': null;
		'user:follow': null;
		'browser:widen': null;
		'browser:narrow': 'closed';
	};
	collapsed: Rule<'expanded', 'expanded', null> & {
		'user:rail': 'expanded';
		'user:dismiss': null;
		'user:follow': null;
		'browser:widen': null;
		'browser:narrow': 'closed';
	};
	open: Rule<'closed', null, 'closed'> & {
		'user:rail': null;
		'user:dismiss': 'closed';
		'user:follow': 'closed';
		/** The view it had when the screen was last wide. */
		'browser:widen': 'as before';
		'browser:narrow': null;
	};
	closed: Rule<'open', 'open', null> & {
		'user:rail': null;
		'user:dismiss': null;
		'user:follow': null;
		'browser:widen': 'as before';
		'browser:narrow': null;
	};
};

export const sidebarRules: SidebarRules = {
	expanded: {
		'user:trigger': 'collapsed',
		'user:rail': 'collapsed',
		'user:shortcut': 'collapsed',
		'user:dismiss': null,
		'user:follow': null,
		'browser:widen': null,
		'browser:narrow': 'closed',
		'app:toggle': 'collapsed',
		'app:show': null,
		'app:hide': 'collapsed'
	},
	collapsed: {
		'user:trigger': 'expanded',
		'user:rail': 'expanded',
		'user:shortcut': 'expanded',
		'user:dismiss': null,
		'user:follow': null,
		'browser:widen': null,
		'browser:narrow': 'closed',
		'app:toggle': 'expanded',
		'app:show': 'expanded',
		'app:hide': null
	},
	open: {
		'user:trigger': 'closed',
		'user:rail': null,
		'user:shortcut': 'closed',
		'user:dismiss': 'closed',
		'user:follow': 'closed',
		'browser:widen': 'as before',
		'browser:narrow': null,
		'app:toggle': 'closed',
		'app:show': null,
		'app:hide': 'closed'
	},
	closed: {
		'user:trigger': 'open',
		'user:rail': null,
		'user:shortcut': 'open',
		'user:dismiss': null,
		'user:follow': null,
		'browser:widen': 'as before',
		'browser:narrow': null,
		'app:toggle': 'open',
		'app:show': 'open',
		'app:hide': null
	}
};

/** The state after the signal, or `null` if it is ignored. */
export function nextSidebar(state: SidebarState, cause: SidebarCause): SidebarState | null {
	const wide = state.screen === 'wide' ? state.view : state.wide;
	const next = sidebarRules[state.view][cause];
	switch (next) {
		case null:
			return null;
		case 'as before':
			return { screen: 'wide', view: wide };
		case 'open':
		case 'closed':
			return { screen: 'narrow', view: next, wide };
		default:
			return { screen: 'wide', view: next };
	}
}
