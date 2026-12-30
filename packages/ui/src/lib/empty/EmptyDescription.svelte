<script lang="ts">
	import type { EmptyDescriptionProps } from './types.js';

	let { class: className, children, ...rest }: EmptyDescriptionProps = $props();
</script>

<div {...rest} class={['description', className]}>{@render children()}</div>

<style>
	.description {
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		line-height: 1.625;
	}

	.description :global(a) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.description :global(a:hover) {
		color: var(--ui-primary);
	}

	.description :global(p) {
		margin: 0;
	}
</style>
