// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { HTMLInputAttributes } from 'svelte/elements';
import { createCheckbox, type CheckboxState } from './index.js';

let current = false as CheckboxState;
const state = { get: () => current, set: (next: CheckboxState) => void (current = next) };

createCheckbox(state, () => ({})).props satisfies HTMLInputAttributes;
createCheckbox(state, () => ({
	defaultChecked: 'indeterminate',
	oncheckedchange: (checked) => void (checked satisfies boolean)
}));
// @ts-expect-error ARIA calls it mixed, the DOM and this component do not
createCheckbox(state, () => ({ defaultChecked: 'mixed' }));
