import type { ComponentProps } from 'svelte';
import type { Typography, TypographyLength, TypographyPreset, TypographyScroll } from './index.js';

type Props = Omit<ComponentProps<typeof Typography>, 'children'>;
type ScrollProps = Omit<ComponentProps<typeof TypographyScroll>, 'children'>;

({ preset: 'chat', size: '15px', leading: 1.6, flow: '1.25em', id: 'post' }) satisfies Props;
({ preset: undefined, size: undefined }) satisfies Props;
'0.5rem' satisfies TypographyLength;

// @ts-expect-error a length needs a unit
'15' satisfies TypographyLength;
// @ts-expect-error unknown unit
'15pt' satisfies TypographyLength;
// @ts-expect-error unknown preset
'huge' satisfies TypographyPreset;
// @ts-expect-error line height is a multiple, not a length
({ leading: '24px' }) satisfies Props;

({ 'aria-label': 'Prices' }) satisfies ScrollProps;
// @ts-expect-error a focusable area needs a name
({}) satisfies ScrollProps;
