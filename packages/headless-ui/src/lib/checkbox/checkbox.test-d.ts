// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { HTMLInputAttributes } from 'svelte/elements';
import { createCheckbox, type CheckboxState } from './index.js';

let current = 'unchecked' as CheckboxState;
const state = { get: () => current, set: (next: CheckboxState) => void (current = next) };

createCheckbox(state, () => ({})).props satisfies HTMLInputAttributes;
createCheckbox(state, () => ({
	defaultState: 'indeterminate',
	onchange: (chosen) => void (chosen satisfies 'checked' | 'unchecked')
}));
// @ts-expect-error a boolean cannot say indeterminate
createCheckbox(state, () => ({ defaultState: true }));
