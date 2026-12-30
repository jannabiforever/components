// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type {
	InputGroupAddonProps,
	InputGroupButtonProps,
	InputGroupIconButtonProps,
	InputGroupInputProps,
	InputGroupNumberInputProps,
	InputGroupTextareaProps
} from './index.js';

declare const children: Snippet;

({ children, align: 'block-end', press: 'none' }) satisfies InputGroupAddonProps;
({ children, size: 'sm', type: 'submit' }) satisfies InputGroupButtonProps;
({ children, label: 'Copy' }) satisfies InputGroupIconButtonProps;
({ type: 'email', value: '', oninput: (event) => event.currentTarget.value }) satisfies InputGroupInputProps;
({ value: null, min: 0 }) satisfies InputGroupNumberInputProps;
({ value: '', rows: 4 }) satisfies InputGroupTextareaProps;

// @ts-expect-error not a side
({ children, align: 'left' }) satisfies InputGroupAddonProps;
// @ts-expect-error not a choice
({ children, press: true }) satisfies InputGroupAddonProps;
// @ts-expect-error too tall for the group
({ children, size: 'lg' }) satisfies InputGroupButtonProps;
// @ts-expect-error an icon alone needs a label
({ children }) satisfies InputGroupIconButtonProps;
// @ts-expect-error a checkbox has no text to put addons beside
({ type: 'checkbox' }) satisfies InputGroupInputProps;
// @ts-expect-error its value is a number, so it is an InputGroupNumberInput
({ type: 'number' }) satisfies InputGroupInputProps;
// @ts-expect-error the value of a text input is text
({ value: 1 }) satisfies InputGroupInputProps;
// @ts-expect-error the value of a number input is a number
({ value: '1' }) satisfies InputGroupNumberInputProps;
