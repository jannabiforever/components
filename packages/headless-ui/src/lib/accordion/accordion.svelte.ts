import { createAttachmentKey } from 'svelte/attachments';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import { press } from '../press.svelte.js';
import {
	accordionChange,
	isOpen,
	type AccordionCause,
	type AccordionKind,
	type AccordionState,
	type AccordionValue
} from './rules.js';

/** The heading that holds each trigger, `h1` to `h6`. It depends on the page around it. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type AccordionOptions<Value extends AccordionValue, Kind extends AccordionKind> = {
	/** There is no default, because only the app knows which level fits its page. */
	headingLevel: HeadingLevel;
	/** Runs when the user or the browser changed what is open, not when the app sets `value`. */
	onvaluechange?: ((value: AccordionState<Value, Kind>, cause: AccordionCause) => void) | undefined;
};

/** An accordion of any kind, for code that shows its items. */
export interface AnyAccordion<Value extends AccordionValue> {
	readonly headingLevel: HeadingLevel;
	isOpen(item: Value): boolean;
	/** Whether the signal would change what is open. */
	accepts(item: Value, cause: AccordionCause): boolean;
	send(item: Value, cause: AccordionCause): void;
}

/** One accordion. Its type says which items it has and how many can be open. */
export class Accordion<
	Value extends AccordionValue,
	Kind extends AccordionKind
> implements AnyAccordion<Value> {
	readonly kind: Kind;
	readonly headingLevel: HeadingLevel;
	/** What is open. Assign to it to change that from the app. */
	value: AccordionState<Value, Kind>;
	readonly #onvaluechange: AccordionOptions<Value, Kind>['onvaluechange'];

	constructor(
		kind: Kind,
		value: AccordionState<Value, Kind>,
		{ headingLevel, onvaluechange }: AccordionOptions<Value, Kind>
	) {
		this.kind = kind;
		this.headingLevel = headingLevel;
		this.value = $state.raw(value);
		this.#onvaluechange = onvaluechange;
	}

	isOpen(item: Value) {
		return isOpen(this.value, item);
	}

	accepts(item: Value, cause: AccordionCause) {
		return accordionChange(this.kind, this.value, item, cause) !== null;
	}

	send(item: Value, cause: AccordionCause) {
		const change = accordionChange(this.kind, this.value, item, cause);
		if (!change) return;
		this.value = change.open;
		this.#onvaluechange?.(change.open, cause);
	}
}

/**
 * An accordion where at most one item is open. Pressing the open one closes it.
 *
 * ```ts
 * const faq = useSingleAccordion<'shipping' | 'returns'>({ headingLevel: 3 });
 * ```
 */
export function useSingleAccordion<Value extends AccordionValue>(
	options: AccordionOptions<Value, 'single'> & {
		/** The item that is open at the start. */
		value?: Value | undefined;
	}
) {
	return new Accordion<Value, 'single'>('single', options.value, options);
}

/** An accordion where exactly one item is always open, so it needs one to start with. */
export function useSingleRequiredAccordion<Value extends AccordionValue>(
	options: AccordionOptions<Value, 'singleRequired'> & {
		/** The item that is open at the start. */
		value: Value;
	}
) {
	return new Accordion<Value, 'singleRequired'>('singleRequired', options.value, options);
}

/** An accordion where any number of items can be open. */
export function useMultipleAccordion<Value extends AccordionValue>(
	options: AccordionOptions<Value, 'multiple'> & {
		/** The items that are open at the start. */
		value?: readonly Value[] | undefined;
	}
) {
	return new Accordion<Value, 'multiple'>('multiple', options.value ?? [], options);
}

export type AccordionItemOptions<Value extends AccordionValue> = {
	of: AnyAccordion<Value>;
	/** Which item this is. It must be one of the values that `of` was typed with. */
	value: NoInfer<Value>;
	/**
	 * The user cannot open or close it, and find in page does not look inside while it is closed.
	 * The app still can, through the accordion's `value`.
	 */
	disabled?: boolean | undefined;
};

/**
 * The behaviour of one item. Spread `trigger` on a `<button>` that is alone in a heading of
 * `headingLevel`, and `panel` on the element with the content.
 *
 * `id` must be unique in the page and the same on the server, such as `$props.id()`.
 */
export function accordionItem<Value extends AccordionValue>(
	id: string,
	options: () => AccordionItemOptions<Value>
) {
	const open = $derived.by(() => {
		const { of, value } = options();
		return of.isOpen(value);
	});
	const disabled = $derived(options().disabled ?? false);
	const triggerId = `${id}-trigger`;
	const panelId = `${id}-panel`;

	function send(cause: AccordionCause) {
		const { of, value } = options();
		if (!disabled) of.send(value, cause);
	}

	// Made once, because a new attachment would end a press that is under way.
	const pressKey = createAttachmentKey();
	const pressTrigger = press<HTMLButtonElement>(() => ({ onpress: () => send('user:press') }));

	return {
		get open() {
			return open;
		},
		get disabled() {
			return disabled;
		},
		get headingLevel() {
			return options().of.headingLevel;
		},
		get trigger() {
			const { of, value } = options();
			return {
				id: triggerId,
				type: 'button',
				disabled,
				'aria-expanded': open,
				'aria-controls': panelId,
				// It can still take focus. This only says that pressing it does nothing.
				'aria-disabled': !disabled && !of.accepts(value, 'user:press') ? true : undefined,
				[pressKey]: pressTrigger
			} satisfies HTMLButtonAttributes;
		},
		get panel() {
			return {
				id: panelId,
				role: 'region',
				'aria-labelledby': triggerId,
				// Lets find in page and links reach closed content. The browser then removes `hidden`
				// itself, so a disabled item must not have it or it would open anyway.
				hidden: open ? undefined : disabled ? true : 'until-found',
				onbeforematch: () => send('browser:reveal')
			} satisfies HTMLAttributes<HTMLElement>;
		}
	};
}
