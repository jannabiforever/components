<script lang="ts">
	import type { TraceProps } from './types.js';

	let { children, class: className, ...rest }: TraceProps = $props();
</script>

<div {...rest} class={['trace', className]}>
	{@render children()}
</div>

<style>
	.trace {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
	}
	.trace > :global(*) {
		max-width: 100%;
	}
</style>
