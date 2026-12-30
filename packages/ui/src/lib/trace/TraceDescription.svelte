<script lang="ts">
	import type { TraceDescriptionProps } from './types.js';

	let { children, class: className, ...rest }: TraceDescriptionProps = $props();
</script>

<span {...rest} class={['description', className]}>
	{@render children()}
</span>

<style>
	.description {
		flex-shrink: 0;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
</style>
