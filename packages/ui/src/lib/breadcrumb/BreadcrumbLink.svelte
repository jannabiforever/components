<script lang="ts">
	import type { BreadcrumbLinkProps } from './types.js';

	let { children, class: className, ...rest }: BreadcrumbLinkProps = $props();
</script>

<a {...rest} class={['link', className]}>{@render children()}</a>

<style>
	.link {
		border-radius: var(--ui-radius-sm);
		color: inherit;
		text-decoration: none;
		transition: color var(--ui-duration) var(--ui-ease);
	}
	.link:hover {
		color: var(--ui-foreground);
	}
	.link:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
