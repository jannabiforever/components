<script lang="ts">
	import type { AttachmentActionProps } from './types.js';

	let {
		label,
		type = 'button',
		class: className,
		children,
		...rest
	}: AttachmentActionProps = $props();
</script>

<button {...rest} aria-label={label} {type} class={['action', className]}>
	{@render children()}
</button>

<style>
	.action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: transparent;
		color: inherit;
		cursor: pointer;
	}

	.action > :global(svg) {
		width: 0.875rem;
		height: 0.875rem;
	}

	.action:hover {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}

	.action:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 1px;
	}

	.action:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
