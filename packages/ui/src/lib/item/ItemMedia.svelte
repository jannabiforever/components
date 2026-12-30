<script lang="ts">
	import type { ItemMediaProps } from './types.js';

	let { variant = 'default', children, class: className, ...rest }: ItemMediaProps = $props();
</script>

<div {...rest} class={['media', className]} data-variant={variant}>{@render children()}</div>

<style>
	.media {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		gap: calc(var(--ui-space) * 2);
		align-self: var(--_item-media-align);
	}
	/* After the content, such as an arrow in a link. */
	:global([data-item-content]) ~ .media {
		align-self: center;
	}
	.media[data-variant='icon'] {
		/* Icons take their size from the font. The height is one line of the title. */
		block-size: calc(var(--ui-text-sm) * 1.5);
		font-size: var(--ui-text-md);
	}
	.media[data-variant='image'] {
		inline-size: var(--_item-image);
		block-size: var(--_item-image);
		border-radius: var(--ui-radius-sm);
		overflow: hidden;
	}
	.media[data-variant='image'] :global(img) {
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}
</style>
