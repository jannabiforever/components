<script lang="ts">
	import type { AlertDescriptionProps } from './alert.js';

	let { children, class: className, ...rest }: AlertDescriptionProps = $props();
</script>

<div {...rest} class={['alert-description', className]}>{@render children()}</div>

<style>
	.alert-description {
		color: var(--muted-foreground);
		text-wrap: pretty;
	}

	:global([data-variant='destructive']) .alert-description {
		color: inherit;
	}

	.alert-description :global(a) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.alert-description :global(p) {
		margin: 0;
	}

	.alert-description :global(p:not(:last-child)) {
		margin-block-end: 1rem;
	}
</style>
