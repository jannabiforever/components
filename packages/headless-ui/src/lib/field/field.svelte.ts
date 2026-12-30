import { getContext, onDestroy, setContext, untrack } from 'svelte';
import {
	buttonProps,
	elementProps,
	inputProps,
	invalidMessages,
	isInvalid,
	noField,
	type ButtonControlProps,
	type ButtonRole,
	type ElementControlProps,
	type ElementRole,
	type FieldState,
	type InputControlProps,
	type Invalid,
	type LabelClick,
	type OwnControlProps
} from './rules.js';

type PartName = 'label' | 'title' | 'description' | 'error';

interface Part {
	readonly name: PartName;
	readonly id: string;
	/** An empty error is on the page, but does not describe anything. */
	readonly active: boolean;
}

interface Control {
	readonly id: string | undefined;
	/** Whether `<label for>` works on it. */
	readonly labelable: boolean;
	/** `undefined` leaves a click on the label to the browser. */
	readonly labelClick: LabelClick | undefined;
}

export interface FieldOptions {
	invalid?: Invalid;
	required?: boolean | undefined;
	disabled?: boolean | undefined;
}

export type FieldSetOptions = Omit<FieldOptions, 'required'>;

class Scope {
	#parts: readonly Part[] = $state.raw([]);
	#controls: readonly Control[] = $state.raw([]);
	#counts = new Map<string, number>();
	#options: () => FieldOptions;

	constructor(
		readonly kind: 'field' | 'set',
		readonly uid: string,
		readonly parent: Scope | undefined,
		options: () => FieldOptions
	) {
		this.#options = options;
	}

	get invalid() {
		return isInvalid(this.#options().invalid);
	}
	get messages() {
		return invalidMessages(this.#options().invalid);
	}
	get required() {
		return !!this.#options().required;
	}
	get disabled() {
		return !!this.#options().disabled;
	}
	get setDisabled(): boolean {
		return (this.kind === 'set' && this.disabled) || !!this.parent?.setDisabled;
	}
	/** The control the label belongs to. */
	get control() {
		return this.#controls[0];
	}
	/**
	 * What `<label for>` points at. Server HTML writes the label before the control exists, so until
	 * then it uses the id the control is going to get. That keeps the label working without JavaScript.
	 */
	get labelTarget() {
		if (!this.control) return this.kind === 'field' ? `${this.uid}-control` : undefined;
		return this.control.labelable ? this.control.id : undefined;
	}

	ids(name: PartName) {
		return this.#parts.filter((part) => part.name === name && part.active).map(({ id }) => id);
	}

	get describedBy() {
		return [...this.ids('description'), ...this.ids('error')];
	}

	/** What a control directly inside this scope is told. */
	get state(): FieldState {
		const { invalid, setDisabled } = this;
		// The browser announces a fieldset's legend and description on the way in. Repeating them on
		// each control would say them twice.
		if (this.kind === 'set') return { ...noField, invalid, setDisabled };
		return {
			labels: this.ids('label'),
			titles: this.ids('title'),
			descriptions: this.describedBy,
			invalid,
			required: this.required,
			disabled: this.disabled,
			setDisabled
		};
	}

	/** Same order on the server and in the browser, so the ids match when hydrating. */
	newId(name: string) {
		const count = (this.#counts.get(name) ?? 0) + 1;
		this.#counts.set(name, count);
		return `${this.uid}-${name}${count > 1 ? `-${count}` : ''}`;
	}

	// Registering while the component is created, not in an effect, lets server HTML carry the links
	// to everything above the control. Links to what comes after it are added in the browser.
	addPart(part: Part) {
		untrack(() => (this.#parts = [...this.#parts, part]));
		onDestroy(() => (this.#parts = this.#parts.filter((other) => other !== part)));
	}

	addControl(control: Control) {
		untrack(() => (this.#controls = [...this.#controls, control]));
		onDestroy(() => (this.#controls = this.#controls.filter((other) => other !== control)));
	}
}

const key = Symbol('field');
const findScope = () => getContext<Scope | undefined>(key);

function requireScope(part: string): Scope {
	const scope = findScope();
	if (!scope) throw new Error(`${part} must be inside a Field or a FieldSet`);
	return scope;
}

export interface Field {
	readonly invalid: boolean;
	readonly required: boolean;
	/** Also true inside a disabled FieldSet. */
	readonly disabled: boolean;
}

/**
 * Ties one control to its label, description and error. Call it while creating the component that
 * wraps them, with that component's `$props.id()`.
 */
export function createField(uid: string, options: () => FieldOptions = () => ({})): Field {
	const scope = setContext(key, new Scope('field', uid, findScope(), options));
	return {
		get invalid() {
			return scope.invalid;
		},
		get required() {
			return scope.required;
		},
		get disabled() {
			return scope.disabled || scope.setDisabled;
		}
	};
}

export type FieldSetProps = {
	disabled: boolean | undefined;
	'aria-describedby': string | undefined;
};

/** Groups several fields. Spread `props` on a `<fieldset>`; its `<legend>` needs no wiring. */
export function createFieldSet(
	uid: string,
	options: () => FieldSetOptions & Pick<OwnControlProps, 'aria-describedby'> = () => ({})
): { readonly invalid: boolean; readonly props: FieldSetProps } {
	const scope = setContext(key, new Scope('set', uid, findScope(), options));
	return {
		get invalid() {
			return scope.invalid;
		},
		get props() {
			const own = options()['aria-describedby'];
			return {
				disabled: scope.disabled || undefined,
				'aria-describedby': [own, ...scope.describedBy].filter(Boolean).join(' ') || undefined
			};
		}
	};
}

export interface FieldControl<Props> {
	/** Spread these after the component's own props. */
	readonly props: Props;
}

function control<Props>(
	kind: Pick<Control, 'labelable' | 'labelClick'>,
	own: () => OwnControlProps,
	build: (field: FieldState, own: OwnControlProps, id: string | undefined) => Props
): FieldControl<Props> {
	const scope = findScope();
	const newId = scope?.kind === 'field' ? scope.newId('control') : undefined;
	const id = () => own().id ?? newId;
	scope?.addControl({
		...kind,
		get id() {
			return id();
		}
	});
	return {
		get props() {
			return build(scope?.state ?? noField, own(), id());
		}
	};
}

/**
 * Connects an `<input>`, `<select>` or `<textarea>` to the Field around it. Outside a Field it
 * returns the control's own attributes, so a component can always call it.
 */
export function inputControl(own: () => OwnControlProps): FieldControl<InputControlProps> {
	return control({ labelable: true, labelClick: undefined }, own, inputProps);
}

/** Connects a `<button>` that acts as a control, such as a checkbox or the trigger of a select. */
export function buttonControl<Role extends ButtonRole>(
	{ role, labelClick }: { role: Role; labelClick: LabelClick },
	own: () => OwnControlProps
): FieldControl<ButtonControlProps<Role>> {
	return control({ labelable: true, labelClick }, own, (field, props, id) =>
		buttonProps(role, field, props, id)
	);
}

/** Connects an element the browser does not treat as a form control, such as a `<div>`. */
export function elementControl<Role extends ElementRole>(
	{ role, labelClick }: { role: Role; labelClick: LabelClick },
	own: () => OwnControlProps
): FieldControl<ElementControlProps<Role>> {
	return control({ labelable: false, labelClick }, own, (field, props, id) =>
		elementProps(role, field, props, id)
	);
}

export interface OwnPartProps {
	id?: string | null | undefined;
}

function part(name: PartName, own: () => OwnPartProps, active: (scope: Scope) => boolean = () => true) {
	const scope = requireScope(`Field ${name}`);
	const newId = scope.newId(name);
	const id = () => own().id ?? newId;
	scope.addPart({
		name,
		get id() {
			return id();
		},
		get active() {
			return active(scope);
		}
	});
	return { scope, id };
}

type LabelClickEvent = MouseEvent & { currentTarget: EventTarget & HTMLLabelElement };

export interface OwnLabelProps extends OwnPartProps {
	onclick?: ((event: LabelClickEvent) => void) | null | undefined;
}

export type FieldLabelProps = {
	id: string;
	for: string | undefined;
	onclick: (event: LabelClickEvent) => void;
};

const interactive = 'a[href], button, input, select, textarea, [tabindex]';

/** For the `<label>`. */
export function fieldLabel(own: () => OwnLabelProps = () => ({})): { readonly props: FieldLabelProps } {
	const { scope, id } = part('label', own);

	function onclick(event: LabelClickEvent) {
		own().onclick?.(event);
		const { control } = scope;
		if (event.defaultPrevented || !control?.labelClick || !control.id) return;
		// Like the browser, leave a link or button inside the label alone.
		const inner = event.target instanceof Element && event.target.closest(interactive);
		if (inner && event.currentTarget.contains(inner)) return;
		// The browser already clicks a button for its label.
		if (control.labelable && control.labelClick === 'activate') return;
		event.preventDefault();
		const root = event.currentTarget.getRootNode() as Document | ShadowRoot;
		const element = root.getElementById(control.id);
		if (!element || element.matches(':disabled, [aria-disabled="true"]')) return;
		element.focus();
		if (control.labelClick === 'activate') element.click();
	}

	return {
		get props() {
			return { id: id(), for: scope.labelTarget, onclick };
		}
	};
}

/** For text that names the control without being a `<label>`. Clicking it does nothing. */
export function fieldTitle(own: () => OwnPartProps = () => ({})): { readonly props: { id: string } } {
	const { id } = part('title', own);
	return {
		get props() {
			return { id: id() };
		}
	};
}

/** For help text. */
export function fieldDescription(
	own: () => OwnPartProps = () => ({})
): { readonly props: { id: string } } {
	const { id } = part('description', own);
	return {
		get props() {
			return { id: id() };
		}
	};
}

/**
 * For the error. Keep the element on the page while there is no message, because a screen reader
 * only announces changes inside an element it already knows.
 */
export function fieldError(own: () => OwnPartProps = () => ({})): {
	readonly messages: readonly string[];
	readonly props: { id: string };
} {
	const { scope, id } = part('error', own, (scope) => scope.messages.length > 0);
	return {
		get messages() {
			return scope.messages;
		},
		get props() {
			return { id: id() };
		}
	};
}
