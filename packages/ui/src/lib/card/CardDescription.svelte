<script lang="ts">
	import type { CardDescriptionProps } from './types.js';

	let { children, class: className, ...rest }: CardDescriptionProps = $props();
</script>

<div {...rest} class={['description', className]}>{@render children()}</div>

<style>
	.description {
		color: var(--ui-muted-foreground);
		overflow-wrap: anywhere;
	}
</style>
