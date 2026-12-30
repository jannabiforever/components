// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { FieldErrorProps, FieldLabelProps, FieldProps, FieldSetProps } from './index.js';

declare const children: FieldProps['children'];

({ children, invalid: ['Too short'], orientation: 'responsive' }) satisfies FieldProps;
({ children, invalid: [{ message: 'Too short' }, undefined] }) satisfies FieldSetProps;

// @ts-expect-error a message must be in a list
({ children, invalid: 'Too short' }) satisfies FieldProps;
// @ts-expect-error not an orientation
({ children, orientation: 'row' }) satisfies FieldProps;
// @ts-expect-error a fieldset has no `required`; put it on each Field
({ children, required: true }) satisfies FieldSetProps;
// @ts-expect-error the Field decides which control the label belongs to
({ children, for: 'email' }) satisfies FieldLabelProps;
// @ts-expect-error messages come from `invalid`, so the control and the text cannot disagree
({ children }) satisfies FieldErrorProps;
