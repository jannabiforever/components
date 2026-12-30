<script lang="ts">
	import type { MarkerContentProps } from './types.js';

	let { children, class: className, ...rest }: MarkerContentProps = $props();
</script>

<span {...rest} class={['marker-content', className]}>
	{@render children()}
</span>

<style>
	.marker-content {
		min-width: 0;
		overflow-wrap: break-word;
	}
</style>
