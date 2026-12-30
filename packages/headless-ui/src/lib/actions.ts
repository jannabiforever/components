/**
 * What a user does to an element, independent of the DOM events behind it.
 *
 * Only actions that the DOM has no single event for belong here. Focus and keyboard events
 * are already typed by `svelte/elements`.
 */

/** The element that handled the action. */
type ActionOn<Target extends Element> = {
	readonly currentTarget: Target;
};

/** How a hold began. Narrowing `input` also narrows `event`. */
export type PressSource =
	| { readonly input: 'mouse' | 'pen' | 'touch'; readonly event: PointerEvent }
	| { readonly input: 'keyboard'; readonly event: KeyboardEvent }
	/** A click that no hold on the element led to, such as one from a screen reader or `click()`. */
	| { readonly input: 'virtual'; readonly event: MouseEvent };

export type PressInput = PressSource['input'];

/** The element is being held down. */
export type PressStart<Target extends Element = Element> = ActionOn<Target> &
	PressSource & { readonly type: 'pressstart' };

/**
 * The element was pressed. This is the one to act on. `event` is always the browser's click, so
 * `preventDefault()` stops what the click would do, such as submitting a form.
 */
export type Press<Target extends Element = Element> = ActionOn<Target> & {
	readonly type: 'press';
	readonly input: PressInput;
	readonly event: MouseEvent;
};

/**
 * The hold is over. Every `pressstart` is followed by exactly one of these. When `completed` is
 * true, a click ended it and `press` comes next. When it is false the press was abandoned, for example by releasing off the element or scrolling. `event`
 * is then undefined if no DOM event ended it, such as when the element was disabled or removed.
 */
export type PressEnd<Target extends Element = Element> = ActionOn<Target> & {
	readonly type: 'pressend';
} & (
		| {
				readonly completed: true;
				readonly input: PressInput;
				readonly event: MouseEvent;
		  }
		| {
				readonly completed: false;
				readonly input: PressInput;
				readonly event: Event | undefined;
		  }
	);

/** Touch has no hover, so only a mouse or pen can start one. */
type HoverSource = { readonly input: 'mouse' | 'pen'; readonly event: PointerEvent };

export type HoverStart<Target extends Element = Element> = ActionOn<Target> &
	HoverSource & { readonly type: 'hoverstart' };

export type HoverEnd<Target extends Element = Element> = ActionOn<Target> &
	HoverSource & { readonly type: 'hoverend' };

/** Every action, narrowed by `type`. */
export type Action<Target extends Element = Element> =
	| PressStart<Target>
	| Press<Target>
	| PressEnd<Target>
	| HoverStart<Target>
	| HoverEnd<Target>;

export type ActionType = Action['type'];

/** The action with the given `type`. */
export type ActionOf<Type extends ActionType, Target extends Element = Element> = Extract<
	Action<Target>,
	{ readonly type: Type }
>;

/** Component props for handling actions: `onpress`, `onhoverstart` and so on. */
export type ActionProps<Target extends Element = Element> = {
	[Type in ActionType as `on${Type}`]?: ((action: ActionOf<Type, Target>) => void) | undefined;
};
