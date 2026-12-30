import type { CodeLine, CodeLineContent, CodeLineVariant, CodeToken } from './types.js';

export type Line = { readonly content: CodeLineContent; readonly variant: CodeLineVariant };

/** One entry per line. A line break at the very end does not start another line. */
export function toLines(code: string | readonly CodeLine[]): Line[] {
	const lines = typeof code === 'string' ? code.replace(/\r?\n$/, '').split(/\r?\n/) : code;
	return lines.map((line) =>
		typeof line === 'object' && 'content' in line
			? { content: line.content, variant: line.variant ?? 'default' }
			: { content: line, variant: 'default' }
	);
}

export function tokenStyle({ color, bgColor, fontStyle = 0, htmlStyle }: CodeToken) {
	// Shiki uses -1 for "not set", which would otherwise have every bit on.
	const font = Math.max(fontStyle, 0);
	const decoration = [font & 4 && 'underline', font & 8 && 'line-through'].filter(Boolean);
	const style = htmlStyle ?? {
		color,
		'background-color': bgColor,
		'font-style': font & 1 ? 'italic' : undefined,
		'font-weight': font & 2 ? 'bold' : undefined,
		'text-decoration': decoration.join(' ') || undefined
	};
	const css = Object.entries(style).flatMap(([name, value]) => (value ? `${name}:${value}` : []));
	return css.join(';') || undefined;
}
