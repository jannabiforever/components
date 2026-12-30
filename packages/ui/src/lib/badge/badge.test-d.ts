import type { ComponentProps } from 'svelte';
import type { Badge, BadgeLink } from './index.js';

type BadgeInput = ComponentProps<typeof Badge>;
type BadgeLinkInput = ComponentProps<typeof BadgeLink>;

declare const children: BadgeInput['children'];

({ children }) satisfies BadgeInput;
({ children, variant: 'ghost', title: 'New' }) satisfies BadgeInput;
({ children, href: '/', variant: 'link', target: '_blank' }) satisfies BadgeLinkInput;

// @ts-expect-error a badge needs content
({}) satisfies BadgeInput;
// @ts-expect-error unknown variant
({ children, variant: 'primary' }) satisfies BadgeInput;
// @ts-expect-error only a real link may look like one
({ children, variant: 'link' }) satisfies BadgeInput;
// @ts-expect-error a plain badge goes nowhere
({ children, href: '/' }) satisfies BadgeInput;
// @ts-expect-error a link needs a destination
({ children }) satisfies BadgeLinkInput;
// @ts-expect-error a possibly missing destination is not enough
({ children, href: undefined }) satisfies BadgeLinkInput;
