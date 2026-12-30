<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import type { TextareaProps } from './types.js';

	let {
		value = $bindable(),
		sizing = 'content',
		rows = 2,
		maxRows,
		class: className,
		...rest
	}: TextareaProps = $props();
	const control = inputControl(() => rest);
</script>

<textarea
	{...rest}
	{...control.props}
	class={['textarea', className]}
	data-sizing={sizing}
	{rows}
	style:--_rows={rows}
	style:--_max-rows={maxRows}
	bind:value
></textarea>

<style>
	.textarea {
		--_padding: calc(var(--ui-space) * 2);
		--_frame: calc(var(--_padding) * 2 + 2px);
		display: block;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		min-height: calc(var(--_rows) * 1lh + var(--_frame));
		/* Without maxRows this is invalid, which means no limit. */
		max-height: calc(var(--_max-rows) * 1lh + var(--_frame));
		margin: 0;
		padding: var(--_padding) calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: transparent;
		box-shadow: var(--ui-shadow-xs);
		color: inherit;
		font: inherit;
		/* iOS zooms the page when focusing text smaller than 1rem. */
		font-size: var(--ui-text-md);
		line-height: 1.5;
		resize: none;
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	@media (min-width: 48rem) {
		.textarea {
			font-size: var(--ui-text-sm);
		}
	}

	.textarea[data-sizing='content'] {
		field-sizing: content;
	}
	.textarea[data-sizing='drag'] {
		resize: vertical;
	}
	/* Browsers that cannot grow it get the handle instead. */
	@supports not (field-sizing: content) {
		.textarea[data-sizing='content'] {
			resize: vertical;
		}
	}

	.textarea::placeholder {
		color: var(--ui-muted-foreground);
		opacity: 1;
	}
	.textarea:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.textarea[aria-invalid]:not([aria-invalid='false']) {
		border-color: var(--ui-destructive);
	}
	.textarea:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}
</style>
