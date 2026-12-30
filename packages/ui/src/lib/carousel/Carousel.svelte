<script lang="ts">
	import { createCarousel } from '@jannabiforever/headless-ui/carousel';
	import { setCarousel } from './context.js';
	import type { CarouselProps } from './types.js';

	let {
		label,
		orientation = 'horizontal',
		align = 'start',
		ends = 'stop',
		fling = 'one',
		pastEnd = 'contain',
		mouse = 'drag',
		index = $bindable(0),
		perView = 1,
		spacing = 4,
		autoplay,
		playing = $bindable(true),
		onplayingchange,
		class: className,
		style,
		children,
		...rest
	}: CarouselProps = $props();

	const carousel = createCarousel(() => ({
		axis: orientation,
		align,
		ends,
		fling,
		pastEnd,
		mouse,
		index,
		onindexchange: (next) => (index = next),
		autoplay:
			autoplay === undefined
				? undefined
				: {
						delay: autoplay,
						playing,
						onplayingchange(next, why) {
							playing = next;
							onplayingchange?.(next, why);
						}
					}
	}));

	setCarousel({
		carousel,
		get orientation() {
			return orientation;
		}
	});
</script>

<div
	aria-roledescription="carousel"
	{...rest}
	role="region"
	aria-label={label}
	class={['carousel', className]}
	style="--_per-view: {perView}; --_spacing: {spacing}; {style ?? ''}"
	data-orientation={orientation}
	{@attach carousel.root}
>
	{@render children()}
</div>

<style>
	.carousel {
		position: relative;
		anchor-scope: --_carousel-content;
	}
</style>
