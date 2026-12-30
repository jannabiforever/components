<script lang="ts">
	import type { EmptyMediaProps } from './types.js';

	let { variant = 'default', class: className, children, ...rest }: EmptyMediaProps = $props();
</script>

<div {...rest} data-variant={variant} class={['media', className]}>{@render children()}</div>

<style>
	.media {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		margin-block-end: calc(var(--ui-space) * 2);
	}

	.media[data-variant='icon'] {
		inline-size: calc(var(--ui-space) * 10);
		block-size: calc(var(--ui-space) * 10);
		border-radius: var(--ui-radius-lg);
		background: var(--_icon-background, var(--ui-muted));
		color: var(--ui-foreground);
	}

	.media[data-variant='icon'] > :global(svg) {
		inline-size: calc(var(--ui-space) * 6);
		block-size: calc(var(--ui-space) * 6);
	}
</style>
