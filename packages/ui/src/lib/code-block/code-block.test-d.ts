// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type {
	CodeBlockContentProps,
	CodeBlockCopyButtonProps,
	CodeBlockProps,
	CodeToken
} from './index.js';

declare const children: Snippet;

/** The parts of a Shiki 4 token that matter here. */
declare const shikiTokens: {
	content: string;
	offset: number;
	color?: string | undefined;
	bgColor?: string | undefined;
	fontStyle?: -1 | 0 | 1 | 2 | 4 | 8 | undefined;
	htmlStyle?: Record<string, string> | undefined;
}[][];

({ code: 'let a' }) satisfies CodeBlockContentProps;
({ code: shikiTokens }) satisfies CodeBlockContentProps;
({
	code: shikiTokens.map((content, line) => ({ content, variant: line === 2 ? 'added' : 'default' }))
}) satisfies CodeBlockContentProps;
({ code: ['a', { content: 'b', variant: 'removed' }], lineNumbers: { from: 40 } }) satisfies CodeBlockContentProps;
({ value: 'pnpm i', disabled: true }) satisfies CodeBlockCopyButtonProps;
({ content: 'let', color: 'red' }) satisfies CodeToken;

// @ts-expect-error there is nothing to show
({}) satisfies CodeBlockContentProps;
// @ts-expect-error the code goes in `code`, because markup would add line breaks of its own
({ code: '', children }) satisfies CodeBlockContentProps;
// @ts-expect-error code always reads left to right
({ code: '', dir: 'rtl' }) satisfies CodeBlockContentProps;
// @ts-expect-error not a variant
({ code: [{ content: '', variant: 'deleted' }] }) satisfies CodeBlockContentProps;
// @ts-expect-error a first number belongs to `lineNumbers`, so it cannot be set without them
({ code: '', startLine: 40 }) satisfies CodeBlockContentProps;
// @ts-expect-error it would copy nothing
({}) satisfies CodeBlockCopyButtonProps;
// @ts-expect-error the icon shows how the copy went
({ value: '', children }) satisfies CodeBlockCopyButtonProps;
// @ts-expect-error a line has this variant, the block does not
({ variant: 'added', children }) satisfies CodeBlockProps;
