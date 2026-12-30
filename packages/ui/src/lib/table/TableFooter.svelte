<script lang="ts">
	import type { TableFooterProps } from './types.js';

	let { children, class: className, ...rest }: TableFooterProps = $props();
</script>

<tfoot {...rest} class={['footer', className]}>{@render children()}</tfoot>

<style>
	.footer {
		border-block-start: 1px solid var(--ui-border);
		background: color-mix(in oklab, var(--ui-muted) 50%, transparent);
		font-weight: 500;
	}
	.footer > :global(tr:last-child) {
		border-block-end: 0;
	}
</style>
