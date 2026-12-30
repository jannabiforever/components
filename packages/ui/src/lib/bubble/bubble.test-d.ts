// Compile-time checks, run by `pnpm check`. Each @ts-expect-error fails the check if the mistake is ever accepted.
import type { ComponentProps, Snippet } from 'svelte';
import type { Bubble, BubbleButton, BubbleLink, BubbleReactions } from './index.js';

declare const children: Snippet;

({ children }) satisfies ComponentProps<typeof Bubble>;
({ children, variant: 'ghost', align: 'end', id: 'x' }) satisfies ComponentProps<typeof Bubble>;
// @ts-expect-error unknown variant
({ children, variant: 'primary' }) satisfies ComponentProps<typeof Bubble>;
// @ts-expect-error physical direction
({ children, align: 'right' }) satisfies ComponentProps<typeof Bubble>;
// @ts-expect-error empty bubble
({}) satisfies ComponentProps<typeof Bubble>;

({ children, href: '/reply' }) satisfies ComponentProps<typeof BubbleLink>;
// @ts-expect-error a link needs href
({ children }) satisfies ComponentProps<typeof BubbleLink>;

({ children, onclick: (event) => event.currentTarget.disabled }) satisfies ComponentProps<
	typeof BubbleButton
>;
// @ts-expect-error href belongs to BubbleLink
({ children, href: '/reply' }) satisfies ComponentProps<typeof BubbleButton>;

({ children, kind: 'summary', label: 'Reactions: heart' }) satisfies ComponentProps<
	typeof BubbleReactions
>;
// @ts-expect-error the kind has to be chosen
({ children, label: 'Reactions: heart' }) satisfies ComponentProps<typeof BubbleReactions>;
// @ts-expect-error screen readers need a label
({ children, kind: 'summary' }) satisfies ComponentProps<typeof BubbleReactions>;
// @ts-expect-error `kind` decides the role
({ children, kind: 'summary', label: 'x', role: 'list' }) satisfies ComponentProps<typeof BubbleReactions>;
