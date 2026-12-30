<script lang="ts">
	import type { AttachmentMediaProps } from './types.js';

	let {
		variant = 'icon',
		class: className,
		children,
		...rest
	}: AttachmentMediaProps = $props();
</script>

<div {...rest} data-variant={variant} class={['media', className]}>
	{@render children()}
</div>

<style>
	.media {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: var(--_media);
		height: var(--_media);
		overflow: hidden;
		border-radius: var(--ui-radius-sm);
		background: var(--ui-muted);
		color: var(--ui-muted-foreground);
	}

	.media[data-variant='icon'] > :global(svg) {
		width: 50%;
		height: 50%;
	}

	.media[data-variant='image'] > :global(img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	:global([data-attachment][data-orientation='vertical']) .media {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
	}

	:global([data-attachment][data-orientation='vertical']) .media[data-variant='icon'] > :global(svg) {
		width: 30%;
		height: 30%;
	}

	:global([data-attachment]:is([data-state='uploading'], [data-state='processing']))
		.media[data-variant='image']
		> :global(img) {
		opacity: 0.5;
	}

	:global([data-attachment][data-state='error']) .media[data-variant='icon'] {
		color: var(--ui-destructive);
	}
</style>
