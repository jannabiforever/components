<script lang="ts">
	import type { AlertDescriptionProps } from './types.js';

	let { children, class: className, ...rest }: AlertDescriptionProps = $props();
</script>

<div {...rest} class={['alert-description', className]}>{@render children()}</div>

<style>
	.alert-description {
		color: var(--_description, var(--ui-muted-foreground));
		text-wrap: pretty;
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
		margin-block-end: calc(var(--ui-space) * 4);
	}
</style>
