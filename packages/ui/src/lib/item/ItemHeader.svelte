<script lang="ts">
	import type { ItemHeaderProps } from './types.js';

	let { children, class: className, ...rest }: ItemHeaderProps = $props();
</script>

<div {...rest} class={['header', className]}>{@render children()}</div>

<style>
	.header {
		display: flex;
		flex-basis: 100%;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 2);
		min-inline-size: 0;
	}
</style>
