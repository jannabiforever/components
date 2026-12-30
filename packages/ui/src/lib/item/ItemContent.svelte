<script lang="ts">
	import type { ItemContentProps } from './types.js';

	let { children, class: className, ...rest }: ItemContentProps = $props();
</script>

<div {...rest} class={['content', className]} data-item-content>{@render children()}</div>

<style>
	.content {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: calc(var(--_item-gap) / 4);
		/* When less than this is left, what follows moves to the next row. */
		min-inline-size: min(8rem, 100%);
	}
	:global([data-item-content]) + .content {
		flex: none;
		min-inline-size: 0;
	}
</style>
