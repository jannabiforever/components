import { getContext, setContext, untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import {
	createFieldSet,
	elementControl,
	inputControl,
	type ElementControlProps,
	type FieldControl,
	type InputControlProps,
	type OwnControlProps
} from '../field/index.js';
import { moveForKey, moveTarget, type RovingRules } from '../roving/index.js';

/**
 * One choice out of a few. `Value` is every option it has, so a misspelled option does not compile.
 * `Empty` is `undefined` while the group can have nothing chosen, and `never` when it started with a
 * choice, because a user cannot take a choice back.
 */
export class RadioGroupHandle<Value extends string, Empty extends undefined = never> {
	/** The chosen option. Set it to choose another. */
	value: Value | Empty = $state()!;
	/** What resetting the form goes back to. */
	readonly initial: Value | Empty;

	constructor(initial: Value | Empty) {
		this.initial = initial;
		this.value = initial;
	}
}

/**
 * Call it while a component initialises.
 *
 * ```ts
 * const plan = useRadioGroup<'free' | 'pro'>('free'); // plan.value: 'free' | 'pro'
 * const size = useRadioGroup<'s' | 'm'>(); // size.value: 's' | 'm' | undefined
 * ```
 */
export function useRadioGroup<Value extends string>(): RadioGroupHandle<Value, undefined>;
export function useRadioGroup<Value extends string>(initial: Value): RadioGroupHandle<Value>;
export function useRadioGroup(initial?: string) {
	return new RadioGroupHandle<string, undefined>(initial);
}

/** A handle of any group with these options, whether or not it can be empty. */
type AnyHandle<Value extends string> = RadioGroupHandle<Value> | RadioGroupHandle<Value, undefined>;

export interface OwnRadioGroupProps<Value extends string> extends OwnControlProps {
	/** Sends the choice with a form under this name. Without it, nothing is sent. */
	name?: string | undefined;
	/** The id of the form, if the group is outside it. */
	form?: string | undefined;
	/** Runs when the user chooses, not when the app sets `value` or a form is reset. */
	onvaluechange?: ((value: Value) => void) | undefined;
}

/** What a radio group has to state, because browsers do not agree on it. */
export interface RadioGroupRules {
	/** An arrow key past the last or first radio goes to the other end, or does nothing. */
	readonly ends: RovingRules['ends'];
}

interface Member {
	readonly input: HTMLInputElement;
	readonly value: string;
}

class Group {
	#members: readonly Member[] = $state.raw([]);

	constructor(
		readonly of: AnyHandle<string>,
		readonly uid: string,
		readonly own: () => OwnRadioGroupProps<string> & RadioGroupRules,
		readonly control: FieldControl<ElementControlProps<'radiogroup'>>
	) {}

	/** The browser ties radios together by name, so there has to be one. */
	get name() {
		return this.own().name || this.uid;
	}

	choose(value: string) {
		this.of.value = value;
		this.own().onvaluechange?.(value);
	}

	add(member: Member) {
		untrack(() => (this.#members = [...this.#members, member]));
		return () => {
			this.#members = untrack(() => this.#members).filter((other) => other !== member);
		};
	}

	/**
	 * WebKit stops at the ends and does not mirror left and right in right-to-left text, so the arrow
	 * keys are handled here. Every other key is left to the browser.
	 */
	#onkeydown(event: KeyboardEvent) {
		const from = this.#members.find(({ input }) => input === event.target);
		if (!from || event.defaultPrevented) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const direction = getComputedStyle(from.input).direction === 'rtl' ? 'rtl' : 'ltr';
		const move = moveForKey('both', direction, event.key);
		if (move !== 'next' && move !== 'previous') return;
		event.preventDefault();

		const items = this.#members
			.map((member) => ({ member, disabled: !canFocus(member.input) }))
			.sort((a, b) => inDocument(a.member.input, b.member.input));
		const target = moveTarget(
			{ ends: this.own().ends, disabledItems: 'skip' },
			items,
			items.find(({ member }) => member === from),
			move
		)?.member;
		if (!target || target === from) return;
		target.input.focus();
		// Chooses it with the same events as a click, which is also what browsers do.
		target.input.click();
	}

	/** Runs after every radio in the first render has been added. */
	readonly attach: Attachment<HTMLElement> = (node) => {
		untrack(() => {
			// Chosen in the server's HTML before this code arrived.
			const early = this.#members.find(({ input }) => input.checked && !input.defaultChecked);
			if (early && this.of.value === this.of.initial) this.choose(early.value);
		});

		$effect(() => {
			// The browser unchecks the others whenever a checked radio joins the group, so write them all
			// again when a radio or the name changes.
			void this.name;
			const { value } = this.of;
			for (const member of this.#members) member.input.checked = member.value === value;
		});

		const offReset = on(node.ownerDocument, 'reset', (event) => {
			// Later listeners can still cancel the reset. A microtask would run before them when the user
			// clicked the button.
			setTimeout(() => {
				if (event.defaultPrevented) return;
				if (this.#members.some(({ input }) => input.form === event.target)) {
					this.of.value = this.of.initial;
				}
			});
		});
		const offFormData = on(node.ownerDocument, 'formdata', (event) => {
			if (!this.own().name) event.formData.delete(this.uid);
		});
		const offKeys = on(node, 'keydown', (event) => this.#onkeydown(event));
		return () => {
			offKeys();
			offReset();
			offFormData();
		};
	};
}

const canFocus = (input: HTMLInputElement) =>
	!input.matches(':disabled') && input.checkVisibility({ visibilityProperty: true });

const inDocument = (a: Node, b: Node) =>
	a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

const key = Symbol('radio-group');

export type RadioGroupProps = ElementControlProps<'radiogroup'>;

/**
 * The element around the radios. Call it while creating its component, with that component's
 * `$props.id()`. Inside a Field, the Field's label, description and error belong to the group.
 */
export function createRadioGroup<Value extends string>(
	of: AnyHandle<Value>,
	uid: string,
	own: () => OwnRadioGroupProps<Value> & RadioGroupRules
): FieldControl<RadioGroupProps> & { readonly attach: Attachment<HTMLElement> } {
	const control = elementControl({ role: 'radiogroup', labelClick: 'focus' }, own);
	// Keeps each radio from taking the Field around the group as its own, and tells the Fields around
	// single radios that they are disabled.
	createFieldSet(`${uid}-options`, () => ({ disabled: !!control.props['aria-disabled'] }));
	// Radios with this handle only ever pass one of its own values.
	const group = new Group(
		of as unknown as AnyHandle<string>,
		uid,
		own as () => OwnRadioGroupProps<string> & RadioGroupRules,
		control
	);
	setContext(key, group);
	return {
		get props() {
			return control.props;
		},
		attach: group.attach
	};
}

export type OwnRadioProps = Omit<OwnControlProps, 'required' | 'aria-invalid'> & {
	/** Belongs to the group. */
	required?: never;
};

export type RadioProps = Omit<InputControlProps, 'aria-invalid'> & {
	type: 'radio';
	name: string;
	form: string | undefined;
	value: string;
	defaultChecked: boolean;
	onchange: () => void;
};

/** One `<input type="radio">`. Arrow keys on it are handled by the group. */
export function createRadio<Value extends string>(
	of: AnyHandle<Value>,
	value: () => NoInfer<Value>,
	own: () => OwnRadioProps
): {
	readonly props: RadioProps;
	/** The group is invalid. ARIA does not allow `aria-invalid` on a single radio. */
	readonly invalid: boolean;
	readonly attach: Attachment<HTMLInputElement>;
} {
	const group = getContext<Group | undefined>(key);
	if (!group || (group.of as unknown) !== of) {
		throw new Error('A radio must be inside the radio group that has the same `of`');
	}
	const control = inputControl(() => ({
		...own(),
		disabled: own().disabled || group.control.props['aria-disabled'],
		required: group.control.props['aria-required']
	}));
	return {
		get props() {
			const { 'aria-invalid': _, ...props } = control.props;
			return {
				...props,
				type: 'radio' as const,
				name: group.name,
				form: group.own().form,
				value: value(),
				defaultChecked: of.initial === value(),
				onchange: () => group.choose(value())
			};
		},
		get invalid() {
			const invalid = group.control.props['aria-invalid'];
			return !!invalid && invalid !== 'false';
		},
		attach: (input) => group.add({ input, value: value() })
	};
}
