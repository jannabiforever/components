<script lang="ts">
	import type { BreadcrumbItemProps } from './types.js';

	let { children, class: className, ...rest }: BreadcrumbItemProps = $props();
</script>

<li {...rest} class={['item', className]}>{@render children()}</li>

<style>
	.item {
		display: inline-flex;
		align-items: center;
		gap: calc(var(--ui-space) * 1.5);
	}
</style>
