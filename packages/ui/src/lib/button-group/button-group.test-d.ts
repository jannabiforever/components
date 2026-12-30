// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type {
	ButtonGroupLabelProps,
	ButtonGroupProps,
	ButtonGroupSeparatorProps
} from './index.js';

declare const children: Snippet;

({ label: 'Align', children }) satisfies ButtonGroupProps;
({ label: 'Zoom', orientation: 'vertical', id: 'zoom', children }) satisfies ButtonGroupProps;
({ for: 'url', children }) satisfies ButtonGroupLabelProps;
({ class: 'mine' }) satisfies ButtonGroupSeparatorProps;

// @ts-expect-error a group needs a name
({ children }) satisfies ButtonGroupProps;
// @ts-expect-error `label` sets this
({ label: 'Align', 'aria-label': 'Align', children }) satisfies ButtonGroupProps;
// @ts-expect-error not an orientation
({ label: 'Align', orientation: 'row', children }) satisfies ButtonGroupProps;
// @ts-expect-error arrow keys do nothing here, so it is not a toolbar
({ label: 'Align', role: 'toolbar', children }) satisfies ButtonGroupProps;

// @ts-expect-error a label has to name an input
({ children }) satisfies ButtonGroupLabelProps;
// @ts-expect-error the group decides the direction
({ orientation: 'vertical' }) satisfies ButtonGroupSeparatorProps;
