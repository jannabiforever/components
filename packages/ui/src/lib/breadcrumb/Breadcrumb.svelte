<script lang="ts">
	import type { BreadcrumbProps } from './types.js';

	let { label = 'Breadcrumb', children, ...rest }: BreadcrumbProps = $props();
</script>

<nav {...rest} aria-label={label}>{@render children()}</nav>
