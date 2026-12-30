// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { LabelProps } from './index.js';

declare const children: LabelProps['children'];

({ children, for: 'email' }) satisfies LabelProps;
({ children, for: null, disabled: true }) satisfies LabelProps;

// @ts-expect-error say which control it names, or `null` for one inside the label
({ children }) satisfies LabelProps;
// @ts-expect-error an id that may be missing would leave the label tied to nothing
({ children, for: undefined }) satisfies LabelProps;
