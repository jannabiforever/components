<script lang="ts">
	import type { AttachmentLinkTriggerProps } from './types.js';

	let { label, href, class: className, ...rest }: AttachmentLinkTriggerProps = $props();
</script>

<a {...rest} aria-label={label} {href} class={['trigger', className]}></a>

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
</style>
