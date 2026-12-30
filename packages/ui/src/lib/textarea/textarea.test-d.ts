// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { TextareaProps } from './index.js';

({ value: 'Hello', sizing: 'drag', rows: 3, maxRows: 8, 'data-testid': 'bio' }) satisfies TextareaProps;
({ oninput: (event) => event.currentTarget.selectionStart }) satisfies TextareaProps;

// @ts-expect-error a textarea only ever holds text
({ value: 3 }) satisfies TextareaProps;
// @ts-expect-error not a sizing
({ sizing: 'both' }) satisfies TextareaProps;
// @ts-expect-error rows is a number of lines
({ rows: '3' }) satisfies TextareaProps;
// @ts-expect-error the width fills the container, so cols would do nothing
({ cols: 40 }) satisfies TextareaProps;
// @ts-expect-error the text goes in `value`
({ children: () => {} }) satisfies TextareaProps;
