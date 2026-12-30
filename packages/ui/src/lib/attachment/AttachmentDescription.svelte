<script lang="ts">
	import type { AttachmentDescriptionProps } from './types.js';

	let { class: className, children, ...rest }: AttachmentDescriptionProps = $props();
</script>

<span {...rest} class={['description', className]}>
	{@render children()}
</span>

<style>
	.description {
		overflow: hidden;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* The reason for a failure is worth more than one line. */
	:global([data-attachment][data-state='error']) .description {
		color: var(--ui-destructive);
		overflow-wrap: anywhere;
		white-space: normal;
	}
</style>
