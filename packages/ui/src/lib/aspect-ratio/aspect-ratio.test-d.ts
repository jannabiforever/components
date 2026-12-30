import type { ComponentProps } from 'svelte';
import type { AspectRatio } from './index.js';

type Props = ComponentProps<typeof AspectRatio>;

({ ratio: 16 / 9, class: 'photo', id: 'cover', 'aria-label': 'Cover' }) satisfies Props;

// @ts-expect-error the ratio is required
({}) satisfies Props;

// @ts-expect-error a CSS string is not a ratio
({ ratio: '16 / 9' }) satisfies Props;

// @ts-expect-error unknown attributes are rejected
({ ratio: 1, raito: 1 }) satisfies Props;
