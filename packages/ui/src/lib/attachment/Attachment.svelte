<script lang="ts">
	import type { AttachmentProps } from './types.js';

	let {
		state = 'done',
		size = 'default',
		orientation = 'horizontal',
		class: className,
		children,
		...rest
	}: AttachmentProps = $props();
</script>

<!-- The parts inside read these data attributes in their own styles. -->
<div
	{...rest}
	data-attachment
	data-state={state}
	data-size={size}
	data-orientation={orientation}
	class={['attachment', className]}
>
	{@render children()}
</div>

<style>
	.attachment {
		--_media: 2.5rem;

		position: relative;
		isolation: isolate;
		display: flex;
		box-sizing: border-box;
		align-items: center;
		gap: 0.625rem;
		width: 18rem;
		max-width: 100%;
		padding: 0.5rem;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		background: var(--ui-card);
		color: var(--ui-card-foreground);
		font-size: var(--ui-text-sm);
	}

	.attachment[data-size='sm'] {
		--_media: 2rem;

		gap: 0.5rem;
		width: 15rem;
		padding: 0.375rem;
		font-size: 0.8125rem;
	}

	.attachment[data-size='xs'] {
		--_media: 1.5rem;

		gap: 0.375rem;
		width: 12rem;
		padding: 0.25rem;
		font-size: var(--ui-text-xs);
	}

	.attachment[data-orientation='vertical'] {
		flex-direction: column;
		align-items: stretch;
		width: 10rem;
	}

	.attachment[data-orientation='vertical'][data-size='sm'] {
		width: 8rem;
	}

	.attachment[data-orientation='vertical'][data-size='xs'] {
		width: 6rem;
	}

	.attachment[data-state='idle'] {
		border-style: dashed;
	}

	.attachment[data-state='error'] {
		border-color: var(--ui-destructive);
	}
</style>
