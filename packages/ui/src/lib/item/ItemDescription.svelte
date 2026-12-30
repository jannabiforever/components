<script lang="ts">
	import type { ItemDescriptionProps } from './types.js';

	let { children, class: className, ...rest }: ItemDescriptionProps = $props();
</script>

<div {...rest} class={['description', className]} data-item-description>{@render children()}</div>

<style>
	.description {
		color: var(--ui-muted-foreground);
		font-size: var(--_item-text);
		overflow-wrap: anywhere;
	}
	.description > :global(a) {
		color: inherit;
	}
</style>
