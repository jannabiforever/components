<script lang="ts">
	import type { EmptyContentProps } from './types.js';

	let { class: className, children, ...rest }: EmptyContentProps = $props();
</script>

<div {...rest} class={['content', className]}>{@render children()}</div>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: calc(var(--ui-space) * 4);
		inline-size: 100%;
		min-inline-size: 0;
		max-inline-size: 24rem;
		font-size: var(--ui-text-sm);
	}
</style>
