<script lang="ts">
	import type { BreadcrumbPageProps } from './types.js';

	let { children, class: className, ...rest }: BreadcrumbPageProps = $props();
</script>

<span {...rest} class={['page', className]} aria-current="page">{@render children()}</span>

<style>
	.page {
		color: var(--ui-foreground);
	}
</style>
