<script lang="ts">
	import { inputGroup } from '@jannabiforever/headless-ui/input-group';
	import type { InputGroupProps } from './types.js';

	let { children, class: className, ...rest }: InputGroupProps = $props();
</script>

<div {...rest} {...inputGroup} class={['input-group', className]}>{@render children()}</div>

<style>
	.input-group {
		display: flex;
		align-items: center;
		box-sizing: border-box;
		inline-size: 100%;
		min-inline-size: 0;
		min-block-size: var(--ui-control-md);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		box-shadow: var(--ui-shadow-xs);
		font-size: var(--ui-text-sm);
		line-height: 1.25rem;
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	.input-group:has(> :global([data-align^='block'])) {
		flex-wrap: wrap;
	}

	/* The group draws the box and the focus outline for its control, whatever the control is. */
	/* The mark is written twice to win over the control's own focus and disabled styles. */
	.input-group :global([data-input-group-control][data-input-group-control]) {
		flex: 1 1 0;
		align-self: stretch;
		box-sizing: border-box;
		min-inline-size: 0;
		margin: 0;
		padding: 0 calc(var(--ui-space) * 3);
		border: 0;
		border-radius: calc(var(--ui-radius-md) - 1px);
		outline: none;
		background: transparent;
		box-shadow: none;
		color: inherit;
		font: inherit;
		/* iOS zooms the page when focusing text smaller than 1rem. */
		font-size: var(--ui-text-md);
	}
	@media (min-width: 48rem) {
		.input-group :global([data-input-group-control][data-input-group-control]) {
			font-size: var(--ui-text-sm);
		}
	}
	.input-group :global(input[data-input-group-control]) {
		min-block-size: calc(var(--ui-control-md) - 2px);
	}
	.input-group :global(textarea[data-input-group-control][data-input-group-control]) {
		padding-block: calc(var(--ui-space) * 2);
	}
	.input-group :global([data-input-group-control]::placeholder) {
		color: var(--ui-muted-foreground);
		opacity: 1;
	}
	/* The addon already leaves room on its side. */
	.input-group:has(> :global([data-align='inline-start']))
		:global([data-input-group-control][data-input-group-control]) {
		padding-inline-start: calc(var(--ui-space) * 2);
	}
	.input-group:has(> :global([data-align='inline-end']))
		:global([data-input-group-control][data-input-group-control]) {
		padding-inline-end: calc(var(--ui-space) * 2);
	}

	.input-group:has(:global([data-input-group-control]:focus-visible)) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.input-group:has(:global([data-input-group-control][aria-invalid]:not([aria-invalid='false']))) {
		border-color: var(--ui-destructive);
	}
	/* An addon with a button is left alone: the button may still work, and dims itself if not. */
	.input-group:has(:global([data-input-group-control]:disabled))
		> :global(:is([data-input-group-control], [data-align]:not(:has(button)))) {
		opacity: 0.5;
	}
</style>
