<script lang="ts">
	import type { CardProps } from './types.js';

	let { size = 'default', children, class: className, ...rest }: CardProps = $props();
</script>

<div {...rest} class={['card', className]} data-size={size}>{@render children()}</div>

<style>
	.card {
		/* Read by the parts inside the card. */
		--_card-spacing: calc(var(--ui-space) * 6);
		--_card-title-size: var(--ui-text-md);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: var(--_card-spacing);
		padding-block: var(--_card-spacing);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-xl);
		background: var(--ui-card);
		color: var(--ui-card-foreground);
		box-shadow: var(--ui-shadow-sm);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
	}
	.card[data-size='sm'] {
		--_card-spacing: calc(var(--ui-space) * 4);
		--_card-title-size: var(--ui-text-sm);
	}
	/* Rounds the image itself: clipping the card would also cut off focus rings. */
	.card > :global(img:first-child),
	.card > :global(img:last-child) {
		display: block;
		width: 100%;
	}
	.card > :global(img:first-child) {
		margin-block-start: calc(var(--_card-spacing) * -1);
		border-start-start-radius: calc(var(--ui-radius-xl) - 1px);
		border-start-end-radius: calc(var(--ui-radius-xl) - 1px);
	}
	.card > :global(img:last-child) {
		margin-block-end: calc(var(--_card-spacing) * -1);
		border-end-start-radius: calc(var(--ui-radius-xl) - 1px);
		border-end-end-radius: calc(var(--ui-radius-xl) - 1px);
	}
</style>
