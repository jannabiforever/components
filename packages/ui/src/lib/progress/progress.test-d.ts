// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { Progress } from './index.js';

type Props = ComponentProps<typeof Progress>;

export const known: Props = { value: 40, 'aria-label': 'Upload' };
export const unknown: Props = { value: null, 'aria-labelledby': 'upload-label' };
export const all: Props = {
	value: 60,
	'aria-label': 'Upload',
	'aria-valuetext': '3 of 5 files',
	class: ['a', { b: true }],
	id: 'upload',
	// The union of names keeps the event type.
	onclick: (event) => event.currentTarget.clientWidth
};

// @ts-expect-error an unknown amount is stated with null
export const noValue: Props = { 'aria-label': 'Upload' };
// @ts-expect-error a missing number must not turn into an unknown amount
export const undefinedValue: Props = { value: undefined, 'aria-label': 'Upload' };
// @ts-expect-error a number, not text
export const text: Props = { value: '40', 'aria-label': 'Upload' };
// @ts-expect-error a bar needs a name
export const nameless: Props = { value: 40 };
// @ts-expect-error a name that may be missing is not a name
export const maybeNamed: Props = { value: 40, 'aria-label': undefined };
// @ts-expect-error aria-labelledby would silence aria-label
export const twoNames: Props = { value: 40, 'aria-label': 'Upload', 'aria-labelledby': 'label' };
// @ts-expect-error value is the only way to set the amount
export const twoValues: Props = { value: 40, 'aria-label': 'Upload', 'aria-valuenow': 50 };
// @ts-expect-error the role is fixed
export const role: Props = { value: 40, 'aria-label': 'Upload', role: 'meter' };
