import type { Carousel, CarouselRules } from '@jannabiforever/headless-ui/carousel';
import { createContext } from 'svelte';

export const [getCarousel, setCarousel] = createContext<{
	readonly carousel: Carousel;
	readonly orientation: CarouselRules['axis'];
}>();
