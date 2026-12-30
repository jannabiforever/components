import type { ComponentProps, Snippet } from 'svelte';
import type { Empty, EmptyMedia, EmptyTitle } from './index.js';

declare const children: Snippet;

({ variant: 'outline', id: 'inbox', children }) satisfies ComponentProps<typeof Empty>;
// @ts-expect-error not a variant
({ variant: 'dashed', children }) satisfies ComponentProps<typeof Empty>;
// @ts-expect-error nothing inside
({ variant: 'outline' }) satisfies ComponentProps<typeof Empty>;

// @ts-expect-error `outline` belongs to Empty, not to its media
({ variant: 'outline', children }) satisfies ComponentProps<typeof EmptyMedia>;

({ level: 2, children }) satisfies ComponentProps<typeof EmptyTitle>;
// @ts-expect-error there is no h7
({ level: 7, children }) satisfies ComponentProps<typeof EmptyTitle>;
