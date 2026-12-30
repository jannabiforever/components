// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { DialogHandle } from '../dialog/dialog.svelte.js';
import type Content from './Content.svelte';

type Props = ComponentProps<typeof Content<string, boolean>>;
declare const of: DialogHandle<string, boolean>;
declare const children: Props['children'];

export const right = { of, children, side: 'right', outsideClick: 'stay', class: 'wide' } satisfies Props;

// @ts-expect-error what an outside click does must be said
({ of, children, side: 'right' }) satisfies Props;
// @ts-expect-error the edge must be said
({ of, children, outsideClick: 'close' }) satisfies Props;
// @ts-expect-error not an edge
({ of, children, outsideClick: 'close', side: 'center' }) satisfies Props;
// @ts-expect-error only `open()` opens it, so that it is in the stack
({ ...right, open: true }) satisfies Props;
