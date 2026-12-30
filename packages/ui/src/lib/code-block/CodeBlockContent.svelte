<script lang="ts">
	import { toLines, tokenStyle } from './lines.js';
	import type { CodeBlockContentProps } from './types.js';

	let {
		code,
		wrap = false,
		lineNumbers = false,
		class: className,
		...rest
	}: CodeBlockContentProps = $props();

	// One text node is enough for plain code, and stays cheap while the code is still streaming in.
	const lines = $derived(typeof code === 'string' && !lineNumbers ? null : toLines(code));
	const first = $derived(typeof lineNumbers === 'object' ? lineNumbers.from : 1);
	const digits = $derived(
		lines && lineNumbers ? Math.max(`${first}`.length, `${first + lines.length - 1}`.length) : 0
	);
	const isDiff = $derived(
		lines?.some(({ variant }) => variant === 'added' || variant === 'removed') ?? false
	);
</script>

<!-- Inside `pre`, every space and line break in this markup would show. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex (so that the keyboard can scroll it) -->
<pre
	tabindex="0"
	{...rest}
	dir="ltr"
	class={['content', className]}
	data-wrap={wrap ? '' : undefined}
	data-diff={isDiff ? '' : undefined}
	style:--_digits={digits || undefined}><code
		data-lines={lines ? '' : undefined}
		>{#if lines}{#each lines as { content, variant }, index (index)}<span
					class="line"
					data-variant={variant}
					data-number={digits ? first + index : undefined}
					>{#if typeof content === 'string'}{content}{:else}{#each content as token, part (part)}<span
								style={tokenStyle(token)}>{token.content}</span
							>{/each}{/if}{'\n'}</span
				>{/each}{:else}{code}{/if}</code
	></pre>

<style>
	.content {
		--_marker: 0ch;
		--_numbers: 0ch;
		margin: 0;
		overflow: auto;
		font-family: var(--ui-font-mono);
		font-size: var(--_code-text);
		line-height: 1.6;
		tab-size: 2;
	}
	.content:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: -2px;
	}
	.content[data-diff] {
		--_marker: 2ch;
	}

	code {
		display: block;
		box-sizing: border-box;
		/* As wide as the longest line, so that the tint of a line does not end while scrolling. */
		inline-size: max-content;
		min-inline-size: 100%;
		padding: var(--_code-pad);
		font: inherit;
		white-space: pre;
	}
	code[data-lines] {
		padding-inline: 0;
	}
	.content[data-wrap] code {
		inline-size: auto;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.line {
		display: block;
		position: relative;
		padding-inline: calc(var(--_code-pad) + var(--_numbers) + var(--_marker)) var(--_code-pad);
	}
	.line[data-number] {
		--_numbers: calc(var(--_digits) * 1ch + 2ch);
	}

	/* Numbers and markers are generated, so selecting the code leaves them out. */
	.line[data-number]::before {
		content: attr(data-number);
		/* Browsers that know the second part do not read the number aloud. */
		content: attr(data-number) / '';
		position: absolute;
		inset-inline-start: var(--_code-pad);
		inline-size: calc(var(--_digits) * 1ch);
		color: var(--ui-muted-foreground);
		text-align: end;
	}
	.line[data-variant='added']::after,
	.line[data-variant='removed']::after {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: calc(var(--_code-pad) + var(--_numbers));
	}
	.line[data-variant='added']::after {
		content: '+';
	}
	.line[data-variant='removed']::after {
		content: '−';
	}

	.line[data-variant='added'] {
		background: color-mix(in oklab, var(--ui-chart-2) 15%, transparent);
	}
	.line[data-variant='removed'] {
		background: color-mix(in oklab, var(--ui-destructive) 12%, transparent);
	}
	.line[data-variant='highlighted'] {
		background: var(--ui-muted);
		box-shadow: inset 2px 0 var(--ui-foreground);
	}
</style>
