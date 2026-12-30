// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { CheckboxProps } from './index.js';

({ checked: 'indeterminate', name: 'fruit', value: 'apple', 'data-testid': 'apple' }) satisfies CheckboxProps;
({ oncheckedchange: (checked) => void (checked satisfies boolean) }) satisfies CheckboxProps;

// @ts-expect-error ARIA calls it mixed, this component does not
({ checked: 'mixed' }) satisfies CheckboxProps;
// @ts-expect-error use oncheckedchange
({ onchange: () => {} }) satisfies CheckboxProps;
// @ts-expect-error `checked` holds both, so they cannot disagree
({ indeterminate: true }) satisfies CheckboxProps;
// @ts-expect-error browsers ignore readonly on a checkbox
({ readonly: true }) satisfies CheckboxProps;
// @ts-expect-error a form sends text
({ value: 1 }) satisfies CheckboxProps;
// @ts-expect-error the label is a FieldLabel
({ children: () => {} }) satisfies CheckboxProps;
