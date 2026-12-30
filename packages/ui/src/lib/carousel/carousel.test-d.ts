// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { createCarousel } from '@jannabiforever/headless-ui/carousel';
import type { Snippet } from 'svelte';
import type { CarouselMoveButtonProps, CarouselPlayButtonProps, CarouselProps } from './index.js';

declare const children: Snippet;

({ label: 'Photos', ends: 'wrap', index: 2, children }) satisfies CarouselProps;
({ label: 'Next slide' }) satisfies CarouselMoveButtonProps;

// @ts-expect-error screen readers need to know what the slides are
({ children }) satisfies CarouselProps;
// @ts-expect-error it moves along one axis only
({ label: 'Photos', orientation: 'both', children }) satisfies CarouselProps;
// @ts-expect-error an arrow alone needs a label
({}) satisfies CarouselMoveButtonProps;
// @ts-expect-error the carousel decides this
({ label: 'Next slide', disabled: true }) satisfies CarouselMoveButtonProps;
// @ts-expect-error it needs a label for both states
({ playLabel: 'Play' }) satisfies CarouselPlayButtonProps;

createCarousel(() => ({
	axis: 'horizontal',
	align: 'start',
	ends: 'stop',
	fling: 'one',
	pastEnd: 'contain',
	mouse: 'drag',
	index: 0,
	onindexchange() {},
	autoplay: undefined
}));
// @ts-expect-error without a component every choice must be stated
createCarousel(() => ({ axis: 'horizontal', index: 0, onindexchange() {}, autoplay: undefined }));
