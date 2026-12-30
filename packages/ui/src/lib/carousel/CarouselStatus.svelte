<script lang="ts">
	import { getCarousel } from './context.js';
	import type { CarouselStatusProps } from './types.js';

	let { class: className, children, ...rest }: CarouselStatusProps = $props();

	const { carousel } = getCarousel();
</script>

<div
	{...rest}
	role="status"
	aria-live={carousel.playing ? 'off' : 'polite'}
	class={['status', className]}
>
	{#if carousel.count > 0}
		{@render children({ current: carousel.index + 1, count: carousel.count })}
	{/if}
</div>

<style>
	.status {
		padding-block: calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		text-align: center;
		min-block-size: 1lh;
	}
</style>
