<script lang="ts">
	import type { AttachmentActionsProps } from './types.js';

	let { class: className, children, ...rest }: AttachmentActionsProps = $props();
</script>

<div {...rest} class={['actions', className]}>
	{@render children()}
</div>

<style>
	/* Above the trigger, which covers the card, so both can be clicked. */
	.actions {
		position: relative;
		z-index: 2;
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 0.125rem;
		margin-inline-start: auto;
	}

	:global([data-attachment][data-orientation='vertical']) .actions {
		position: absolute;
		inset-block-start: 0.75rem;
		inset-inline-end: 0.75rem;
		border-radius: var(--ui-radius-md);
		background: var(--ui-card);
	}
</style>
