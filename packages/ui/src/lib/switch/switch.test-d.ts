// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { SwitchProps } from './index.js';

({ checked: true, size: 'sm', name: 'wifi', value: 'yes', 'data-testid': 'wifi' }) satisfies SwitchProps;
({ oncheckedchange: (checked) => checked satisfies boolean }) satisfies SwitchProps;

// @ts-expect-error a switch is on or off, never in between
({ checked: 'mixed' }) satisfies SwitchProps;
// @ts-expect-error the same
({ indeterminate: true }) satisfies SwitchProps;
// @ts-expect-error not a size
({ size: 'lg' }) satisfies SwitchProps;
// @ts-expect-error it is always a checkbox
({ type: 'radio' }) satisfies SwitchProps;
// @ts-expect-error it is always a switch
({ role: 'checkbox' }) satisfies SwitchProps;
// @ts-expect-error browsers ignore readonly on a checkbox; use disabled
({ readonly: true }) satisfies SwitchProps;
// @ts-expect-error use oncheckedchange
({ onchange: () => {} }) satisfies SwitchProps;
