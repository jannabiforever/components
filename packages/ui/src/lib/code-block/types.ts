import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { IconButtonProps } from '../button/index.js';

export type CodeBlockVariant = 'default' | 'destructive';

/** `sm` is for tool and terminal output inside something else. */
export type CodeBlockSize = 'default' | 'sm';

export type CodeLineVariant = 'default' | 'added' | 'removed' | 'highlighted';

/**
 * A piece of a line with its own look. Shiki's tokens have this shape, so the `tokens` that its
 * `codeToTokens` returns can be passed as `code` without changing them.
 */
export type CodeToken = {
	readonly content: string;
	readonly color?: string | undefined;
	readonly bgColor?: string | undefined;
	/** Add up: 1 italic, 2 bold, 4 underline, 8 strikethrough. */
	readonly fontStyle?: number | undefined;
	/** CSS properties. When set, the three above are ignored. */
	readonly htmlStyle?: Readonly<Record<string, string>> | undefined;
};

/** The text of one line, without the line break. */
export type CodeLineContent = string | readonly CodeToken[];

export type CodeLine =
	| CodeLineContent
	| { readonly content: CodeLineContent; readonly variant?: CodeLineVariant | undefined };

export interface CodeBlockProps extends HTMLAttributes<HTMLDivElement> {
	variant?: CodeBlockVariant | undefined;
	size?: CodeBlockSize | undefined;
	children: Snippet;
}

/** Props of the header, its title, the actions and the footer. */
export interface CodeBlockPartProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface CodeBlockContentProps
	extends Omit<HTMLAttributes<HTMLPreElement>, 'children' | 'dir'> {
	/** All the code as one string, or a list of lines when some of them need a look of their own. */
	code: string | readonly CodeLine[];
	/** Continue long lines on the next row, instead of scrolling sideways. */
	wrap?: boolean | undefined;
	/** `{ from: 40 }` numbers the first line 40. */
	lineNumbers?: boolean | { readonly from: number } | undefined;
}

export type CodeBlockCopyButtonProps = Omit<IconButtonProps, 'children' | 'label' | 'value'> & {
	/** What to copy. It does not have to be what is shown, such as a command without its prompt. */
	value: string;
	/** `Copy` unless you say otherwise. */
	label?: string | undefined;
	/** Announced to screen readers after copying. */
	copiedLabel?: string | undefined;
	/** Announced to screen readers when the browser did not copy. */
	failedLabel?: string | undefined;
};
