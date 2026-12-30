<script lang="ts">
	import type { BreadcrumbListProps } from './types.js';

	let { children, class: className, ...rest }: BreadcrumbListProps = $props();
</script>

<ol {...rest} class={['list', className]}>{@render children()}</ol>

<style>
	.list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--ui-space) * 1.5);
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		overflow-wrap: anywhere;
	}
</style>
