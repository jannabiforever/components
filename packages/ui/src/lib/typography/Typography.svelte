<script lang="ts">
	import type { TypographyProps } from './types.js';

	let {
		children,
		preset = 'default',
		size,
		leading,
		flow,
		class: className,
		...rest
	}: TypographyProps = $props();
</script>

<div
	{...rest}
	class={['typography', className]}
	data-typography="root"
	data-preset={preset}
	style:--_typography-size={size}
	style:--_typography-leading={leading}
	style:--_typography-flow={flow}
>
	{@render children()}
</div>

<style>
	/* Registered as a length so that `em` is resolved once, on the container.
	   Otherwise a gap would grow with the font size of each heading. */
	@property --_typography-flow {
		syntax: '<length>';
		inherits: true;
		initial-value: 20px;
	}

	.typography {
		--_typography-size: 1em;
		--_typography-leading: 1.75;
		--_typography-flow: 1.25em;
		font-size: var(--_typography-size);
		line-height: var(--_typography-leading);
		overflow-wrap: break-word;
	}
	.typography[data-preset='chat'] {
		--_typography-leading: 1.6;
		--_typography-flow: 1em;
	}
	.typography[data-preset='compact'] {
		--_typography-size: 0.875rem;
		--_typography-leading: 1.5;
		--_typography-flow: 0.75em;
	}
	.typography[data-preset='reading'] {
		--_typography-size: 1.125rem;
		--_typography-leading: 1.8;
		--_typography-flow: 1.5em;
	}

	/*
	 * Global, because rendered HTML carries no scoping class. `:where` keeps every
	 * rule at zero specificity, so any class or element style wins over it.
	 *
	 * Gaps are only ever above a block, and no rule looks at what comes after an
	 * element, so a block that streams in never moves the ones before it.
	 */
	:global {
		:where([data-typography='root'] *):not(:where([data-typography='exclude'] *)) {
			&:where(
				h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, pre, table, hr, figure, details,
				[data-typography]
			) {
				margin: 0;
			}
			&:where(
				h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, pre, table, hr, figure, details,
				[data-typography]
			):where(:not(:first-child)) {
				margin-block-start: var(--_typography-flow);
			}

			/* Headings */
			&:where(h1, h2, h3, h4, h5, h6) {
				font-weight: 600;
				line-height: 1.3;
			}
			&:where(h1) {
				font-size: 2.25em;
				font-weight: 700;
				letter-spacing: -0.025em;
			}
			&:where(h2) {
				font-size: 1.5em;
				letter-spacing: -0.02em;
			}
			&:where(h3) {
				font-size: 1.25em;
			}
			&:where(h4, h5, h6) {
				font-size: 1em;
			}
			&:where(h6) {
				color: var(--ui-muted-foreground);
			}
			&:where(h1, h2):where(:not(:first-child)) {
				margin-block-start: calc(var(--_typography-flow) * 2);
			}
			&:where(h3, h4, h5, h6):where(:not(:first-child)) {
				margin-block-start: calc(var(--_typography-flow) * 1.5);
			}
			/* A heading sits closer to the text it introduces. */
			&:where(
				:is(h1, h2, h3, h4, h5, h6)
					+ :is(h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, pre, table, figure, details, [data-typography])
			) {
				margin-block-start: calc(var(--_typography-flow) * 0.6);
			}

			/* Inline text */
			&:where(a) {
				color: var(--ui-primary);
				font-weight: 500;
				text-decoration: underline;
				text-underline-offset: 0.25em;
			}
			&:where(a:focus-visible) {
				outline: 2px solid var(--ui-ring);
				outline-offset: 2px;
			}
			&:where(strong, b) {
				font-weight: 600;
			}
			&:where(code, kbd, samp, pre) {
				font-family: var(--ui-font-mono);
				font-size: 0.875em;
			}
			&:where(code, kbd) {
				padding: 0.2em 0.35em;
				border-radius: var(--ui-radius-sm);
				background: var(--ui-muted);
			}

			/* Code blocks */
			&:where(pre) {
				padding: 1em;
				overflow-x: auto;
				border-radius: var(--ui-radius-lg);
				background: var(--ui-muted);
				line-height: 1.6;
			}
			&:where(pre code) {
				padding: 0;
				background: none;
				font-size: inherit;
			}

			/* Lists. `type` on a list picks its marker, so leave that list alone. */
			&:where(ul, ol) {
				padding: 0;
				padding-inline-start: 1.625em;
			}
			&:where(ul:not([type])) {
				list-style-type: disc;
			}
			&:where(ul ul:not([type])) {
				list-style-type: circle;
			}
			&:where(ol:not([type])) {
				list-style-type: decimal;
			}
			&:where(li)::marker {
				color: var(--ui-muted-foreground);
			}
			&:where(li + li, li > :is(ul, ol)) {
				margin-block-start: calc(var(--_typography-flow) * 0.4);
			}
			&:where(dt) {
				font-weight: 600;
			}
			&:where(dd) {
				margin: 0;
				padding-inline-start: 1.625em;
			}
			&:where(dd + dt) {
				margin-block-start: calc(var(--_typography-flow) * 0.6);
			}

			/* Quotes and rules */
			&:where(blockquote) {
				padding-inline-start: 1em;
				border-inline-start: 2px solid var(--ui-border);
				color: var(--ui-muted-foreground);
			}
			&:where(hr) {
				height: 0;
				border: 0;
				border-block-start: 1px solid var(--ui-border);
			}
			&:where(hr):where(:not(:first-child)) {
				margin-block-start: calc(var(--_typography-flow) * 2);
			}
			&:where(hr + *) {
				margin-block-start: calc(var(--_typography-flow) * 2);
			}

			/* Tables. Lines are on cells, above each row, so a new row leaves the last one as it was. */
			&:where(table) {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875em;
				font-variant-numeric: tabular-nums;
			}
			&:where(th, td) {
				padding: 0.6em 0.75em;
				vertical-align: baseline;
			}
			&:where(td, tbody th) {
				border-block-start: 1px solid var(--ui-border);
			}
			&:where(th) {
				font-weight: 600;
			}
			/* Markdown sets column alignment with `align`, which any CSS would override. */
			&:where(th:not([align])) {
				text-align: start;
			}

			/* Media */
			&:where(img, video) {
				max-width: 100%;
				height: auto;
			}
			&:where(figcaption, caption) {
				color: var(--ui-muted-foreground);
				font-size: 0.875em;
			}
			&:where(figcaption) {
				margin-block-start: 0.75em;
			}
			&:where(summary) {
				font-weight: 500;
				cursor: pointer;
			}
		}
	}
</style>
