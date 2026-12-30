<script lang="ts">
	import type { EmptyHeaderProps } from './types.js';

	let { class: className, children, ...rest }: EmptyHeaderProps = $props();
</script>

<div {...rest} class={['header', className]}>{@render children()}</div>

<style>
	.header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		min-inline-size: 0;
		max-inline-size: 24rem;
	}
</style>
