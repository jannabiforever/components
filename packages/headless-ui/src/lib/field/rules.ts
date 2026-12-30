// What a control receives from the Field around it. Plain functions, so RULES.md can be written by
// running them. Nothing here touches the DOM or Svelte.

/** What ARIA 1.2 allows on each role a control can have. */
const roleSupport = {
	button: { invalid: false, required: false },
	checkbox: { invalid: true, required: true },
	combobox: { invalid: true, required: true },
	group: { invalid: false, required: false },
	listbox: { invalid: true, required: true },
	radiogroup: { invalid: true, required: true },
	slider: { invalid: true, required: false },
	spinbutton: { invalid: true, required: true },
	switch: { invalid: true, required: true },
	textbox: { invalid: true, required: true }
} as const satisfies Record<string, { invalid: boolean; required: boolean }>;

type RoleSupport = typeof roleSupport;
export type FieldRole = keyof RoleSupport;
export type InvalidRole = {
	[R in FieldRole]: RoleSupport[R]['invalid'] extends true ? R : never;
}[FieldRole];
export type RequiredRole = {
	[R in FieldRole]: RoleSupport[R]['required'] extends true ? R : never;
}[FieldRole];

/** Roles that can sit on a `<button>`. */
export type ButtonRole = Extract<FieldRole, 'button' | 'checkbox' | 'combobox' | 'switch'>;
/** Roles for an element the browser does not treat as a form control, such as a `<div>`. */
export type ElementRole = Exclude<FieldRole, 'button'>;

/**
 * What clicking the label does. The browser decides for `<input>`, `<select>` and `<textarea>`. For
 * anything else it has to be stated, because `<label for>` clicks a `<button>`, which would open a
 * select, and does nothing at all for a `<div>`.
 */
export type LabelClick = 'focus' | 'activate';

type AriaInvalid = boolean | 'true' | 'false' | 'grammar' | 'spelling';
type Maybe<T> = T | null | undefined;

/** The control's own attributes. They are merged with the Field's, never dropped. */
export interface OwnControlProps {
	id?: Maybe<string>;
	disabled?: Maybe<boolean>;
	required?: Maybe<boolean>;
	'aria-label'?: Maybe<string>;
	'aria-labelledby'?: Maybe<string>;
	'aria-describedby'?: Maybe<string>;
	'aria-invalid'?: Maybe<AriaInvalid>;
}

/** What surrounds a control, as far as its attributes are concerned. */
export interface FieldState {
	/** Ids of FieldLabels, which can point at the control with `for`. */
	readonly labels: readonly string[];
	/** Ids of FieldTitles, which are not `<label>` elements. */
	readonly titles: readonly string[];
	/** Ids of descriptions, then of an error that has a message. */
	readonly descriptions: readonly string[];
	readonly invalid: boolean;
	readonly required: boolean;
	readonly disabled: boolean;
	/** A FieldSet further out is disabled. */
	readonly setDisabled: boolean;
}

export const noField: FieldState = {
	labels: [],
	titles: [],
	descriptions: [],
	invalid: false,
	required: false,
	disabled: false,
	setDisabled: false
};

// These are type aliases, not interfaces, so they can be spread where `data-*` is typed.
type SharedProps = {
	id: string | undefined;
	'aria-labelledby': string | undefined;
	'aria-describedby': string | undefined;
};

export type InputControlProps = SharedProps & {
	disabled: boolean | undefined;
	required: boolean | undefined;
	'aria-invalid': AriaInvalid | undefined;
};

type RoleProps<Role extends FieldRole> = { role: Role } & (Role extends InvalidRole
	? { 'aria-invalid': AriaInvalid | undefined }
	: unknown) &
	(Role extends RequiredRole ? { 'aria-required': true | undefined } : unknown);

export type ButtonControlProps<Role extends ButtonRole = ButtonRole> = SharedProps & {
	disabled: boolean | undefined;
} & RoleProps<Role>;

export type ElementControlProps<Role extends ElementRole = ElementRole> = SharedProps & {
	'aria-disabled': true | undefined;
} & RoleProps<Role>;

const ids = (...lists: readonly (Maybe<string> | readonly string[])[]) =>
	lists.flat().filter(Boolean).join(' ') || undefined;

function shared(
	field: FieldState,
	own: OwnControlProps,
	id: string | undefined,
	name: string | undefined
): SharedProps {
	return {
		id,
		// aria-labelledby would override the control's own aria-label.
		'aria-labelledby': own['aria-labelledby'] ?? (own['aria-label'] ? undefined : name),
		'aria-describedby': ids(own['aria-describedby'], field.descriptions)
	};
}

const invalid = (field: FieldState, own: OwnControlProps) =>
	own['aria-invalid'] ?? (field.invalid || undefined);

function roleProps<Role extends FieldRole>(role: Role, field: FieldState, own: OwnControlProps) {
	const support = roleSupport[role];
	return {
		role,
		...(support.invalid && { 'aria-invalid': invalid(field, own) }),
		...(support.required && { 'aria-required': own.required || field.required || undefined })
	} as RoleProps<Role>;
}

/** For `<input>`, `<select>` and `<textarea>`. */
export function inputProps(
	field: FieldState,
	own: OwnControlProps,
	id: string | undefined
): InputControlProps {
	return {
		// A `<label for>` already names it. Titles need aria-labelledby, which replaces the label.
		...shared(field, own, id, field.titles.length ? ids(field.labels, field.titles) : undefined),
		// A disabled `<fieldset>` disables it without help.
		disabled: own.disabled || field.disabled || undefined,
		required: own.required || field.required || undefined,
		'aria-invalid': invalid(field, own)
	};
}

/** For a `<button>` that acts as a control. */
export function buttonProps<Role extends ButtonRole>(
	role: Role,
	field: FieldState,
	own: OwnControlProps,
	id: string | undefined
): ButtonControlProps<Role> {
	const names = ids(field.labels, field.titles);
	// A plain button shows its value as its text, which a label would replace. Name it by both.
	const name = role === 'button' ? names && ids(names, id) : field.titles.length ? names : undefined;
	return {
		...shared(field, own, id, name),
		disabled: own.disabled || field.disabled || undefined,
		...roleProps(role, field, own)
	};
}

/** For an element the browser does not treat as a form control. */
export function elementProps<Role extends ElementRole>(
	role: Role,
	field: FieldState,
	own: OwnControlProps,
	id: string | undefined
): ElementControlProps<Role> {
	return {
		...shared(field, own, id, ids(field.labels, field.titles)),
		// Neither `disabled` nor a disabled `<fieldset>` reaches it.
		'aria-disabled': own.disabled || field.disabled || field.setDisabled || undefined,
		...roleProps(role, field, own)
	};
}

/**
 * One problem with a value. Fits strings and the issues of Standard Schema validators (Zod, Valibot,
 * ArkType) and SvelteKit forms.
 */
export type FieldIssue = string | { readonly message?: string | undefined };

/**
 * Whether a field is invalid, and why. One value holds both, so a message cannot show while the
 * control still says it is valid. `true` means invalid with no message; an empty list means valid.
 */
export type Invalid = boolean | readonly (FieldIssue | null | undefined)[] | null | undefined;

export function isInvalid(invalid: Invalid): boolean {
	return typeof invalid === 'object' ? !!invalid?.some((issue) => issue != null) : !!invalid;
}

/** The messages to show, without blanks or repeats. */
export function invalidMessages(invalid: Invalid): string[] {
	if (typeof invalid !== 'object' || !invalid) return [];
	const messages = invalid.map((issue) => (typeof issue === 'string' ? issue : issue?.message));
	return [...new Set(messages.filter((message) => !!message))] as string[];
}
