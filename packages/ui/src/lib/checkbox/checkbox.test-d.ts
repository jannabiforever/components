// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { CheckboxProps } from './index.js';

({ state: 'indeterminate', name: 'fruit', value: 'apple', 'data-testid': 'apple' }) satisfies CheckboxProps;
({ onchange: (state) => void (state satisfies 'checked' | 'unchecked') }) satisfies CheckboxProps;

// @ts-expect-error a boolean cannot say indeterminate
({ state: true }) satisfies CheckboxProps;
// @ts-expect-error `state` holds both, so they cannot disagree
({ checked: true }) satisfies CheckboxProps;
// @ts-expect-error `state` holds both, so they cannot disagree
({ indeterminate: true }) satisfies CheckboxProps;
// @ts-expect-error browsers ignore readonly on a checkbox
({ readonly: true }) satisfies CheckboxProps;
// @ts-expect-error a form sends text
({ value: 1 }) satisfies CheckboxProps;
// @ts-expect-error the label is a FieldLabel
({ children: () => {} }) satisfies CheckboxProps;
