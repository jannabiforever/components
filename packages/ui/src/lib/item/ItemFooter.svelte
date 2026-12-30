<script lang="ts">
	import type { ItemFooterProps } from './types.js';

	let { children, class: className, ...rest }: ItemFooterProps = $props();
</script>

<div {...rest} class={['footer', className]}>{@render children()}</div>

<style>
	.footer {
		display: flex;
		flex-basis: 100%;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 2);
		min-inline-size: 0;
	}
</style>
