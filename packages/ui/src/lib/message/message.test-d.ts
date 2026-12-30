// Compile-time checks, run by `pnpm check`. Each @ts-expect-error fails the check if the mistake is ever accepted.
import type { ComponentProps, Snippet } from 'svelte';
import type { Message, MessageGroup } from './index.js';

declare const children: Snippet;
declare const withName: Snippet<[name: string]>;

({ children }) satisfies ComponentProps<typeof Message>;
({ children, align: 'end', avatar: children, header: children, footer: children, id: 'x' }) satisfies ComponentProps<
	typeof Message
>;
// @ts-expect-error physical direction
({ children, align: 'right' }) satisfies ComponentProps<typeof Message>;
// @ts-expect-error a message needs content
({ avatar: children }) satisfies ComponentProps<typeof Message>;
// @ts-expect-error a snippet, not text
({ children, header: 'Mina' }) satisfies ComponentProps<typeof Message>;
// @ts-expect-error nothing passes the snippet its argument
({ children, footer: withName }) satisfies ComponentProps<typeof Message>;

({ children, align: 'end' }) satisfies ComponentProps<typeof MessageGroup>;
// @ts-expect-error the avatar belongs to a message
({ children, avatar: children }) satisfies ComponentProps<typeof MessageGroup>;
