<script lang="ts">
	import type { AttachmentTriggerProps } from './types.js';

	let { label, type = 'button', class: className, ...rest }: AttachmentTriggerProps = $props();
</script>

<button {...rest} aria-label={label} {type} class={['trigger', className]}></button>

<style>
	/* Covers the card, below AttachmentActions. */
	.trigger {
		position: absolute;
		inset: 0;
		z-index: 1;
		padding: 0;
		border: 0;
		border-radius: inherit;
		background: transparent;
		cursor: pointer;
	}

	.trigger:hover {
		background: color-mix(in oklab, var(--ui-foreground) 5%, transparent);
	}

	.trigger:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}

	.trigger:disabled {
		background: transparent;
		cursor: not-allowed;
	}
</style>
