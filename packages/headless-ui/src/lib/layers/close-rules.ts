/**
 * What closes each overlay. `closeRules` is the single source: the types of every cause are derived
 * from it, so code that closes something for a reason its column does not allow does not compile.
 * `tests/closing-rules.spec.ts` tries each cell in real browsers, and writes `rules/closing.md`.
 */
import type { LayerKind } from '../layer-model.js';

export type Overlay = 'Dialog' | 'AlertDialog' | 'Sheet' | 'Drawer' | 'Popover';

/**
 * - `closes`: always
 * - `outsideClick`, `swipe`: if the option with that name is `close`
 * - `stays`: it can happen, and does not close it
 * - `none`: it cannot happen to this one
 */
export type CloseRule = 'closes' | 'outsideClick' | 'swipe' | 'stays' | 'none';

/** The part before the colon is who did it. */
export const closeRules = {
	'user:escape': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'closes'
	},
	'user:close-button': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'none'
	},
	'user:trigger': {
		Dialog: 'none',
		AlertDialog: 'none',
		Sheet: 'none',
		Drawer: 'none',
		Popover: 'closes'
	},
	'user:outside': {
		Dialog: 'stays',
		AlertDialog: 'stays',
		Sheet: 'outsideClick',
		Drawer: 'outsideClick',
		Popover: 'outsideClick'
	},
	'user:swipe': {
		Dialog: 'none',
		AlertDialog: 'none',
		Sheet: 'none',
		Drawer: 'swipe',
		Popover: 'none'
	},
	'user:handle': {
		Dialog: 'none',
		AlertDialog: 'none',
		Sheet: 'none',
		Drawer: 'swipe',
		Popover: 'none'
	},
	'browser:back': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'closes'
	},
	'browser:closed': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'closes'
	},
	'app:result': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'none'
	},
	'app:close': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'closes'
	},
	'app:reopen': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'stays'
	},
	'app:removed': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'closes'
	},
	'layers:below-closed': {
		Dialog: 'closes',
		AlertDialog: 'closes',
		Sheet: 'closes',
		Drawer: 'closes',
		Popover: 'closes'
	},
	'layers:other-opened': {
		Dialog: 'stays',
		AlertDialog: 'stays',
		Sheet: 'stays',
		Drawer: 'stays',
		Popover: 'closes'
	}
} as const satisfies Record<
	`${'user' | 'browser' | 'app' | 'layers'}:${string}`,
	Record<Overlay, CloseRule>
>;

type CloseRules = typeof closeRules;
export type CloseSignal = keyof CloseRules;

/** What can close one of these overlays. */
export type CloseCause<Of extends Overlay = Overlay> = {
	[Signal in CloseSignal]: CloseRules[Signal][Of] extends 'stays' | 'none' ? never : Signal;
}[CloseSignal];

/** One `useDialog` can be shown by any of these, so its cause can be any of theirs. */
export type DialogCloseCause = CloseCause<Exclude<Overlay, 'Popover'>>;
export type PopoverCloseCause = CloseCause<'Popover'>;
export type DismissCause = Exclude<DialogCloseCause, 'app:result'>;

/** How a dialog closed. There is a result exactly when the content gave one. */
export type DialogClosing<Result = unknown> =
	| { readonly cause: 'app:result'; readonly result: Result }
	| { readonly cause: DismissCause };

export type PopoverClosing = { readonly cause: PopoverCloseCause };

/** What the layer stack itself closes a layer for. The rest comes from the overlay. */
type ByStack = {
	dialog: 'user:escape' | 'browser:back' | 'layers:below-closed';
	popover:
		| 'user:escape'
		| 'user:outside'
		| 'browser:back'
		| 'layers:below-closed'
		| 'layers:other-opened';
};
export type StackClosing<Kind extends LayerKind> = { readonly cause: ByStack[Kind] };
