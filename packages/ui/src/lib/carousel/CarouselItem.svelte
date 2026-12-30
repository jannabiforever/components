<script lang="ts">
	import { getCarousel } from './context.js';
	import type { CarouselItemProps } from './types.js';

	let { class: className, style, children, ...rest }: CarouselItemProps = $props();

	const { carousel } = getCarousel();
</script>

<div
	aria-roledescription="slide"
	{...rest}
	role="group"
	class={['item', className]}
	style="{carousel.slideStyle}{style ?? ''}"
	{@attach carousel.slide}
>
	{@render children?.()}
</div>

<style>
	/* `:where` keeps this as weak as one class, so a class of your own can set another size. */
	:where(.item) {
		box-sizing: border-box;
		flex: 0 0
			calc(
				(100% - (var(--_per-view) - 1) * var(--ui-space) * var(--_spacing)) / var(--_per-view)
			);
		min-inline-size: 0;
		min-block-size: 0;
	}
</style>
