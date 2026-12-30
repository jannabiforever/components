<script lang="ts">
	import type { MarkerIconProps } from './types.js';

	let { children, class: className, ...rest }: MarkerIconProps = $props();
</script>

<span {...rest} aria-hidden="true" class={['marker-icon', className]}>
	{@render children()}
</span>

<style>
	.marker-icon {
		display: inline-flex;
		flex-shrink: 0;
		/* Icons take their size from the font. */
		font-size: var(--ui-text-md);
	}
</style>
