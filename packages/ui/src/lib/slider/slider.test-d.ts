// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { RangeSliderProps, SliderProps } from './index.js';

const labels = ['From', 'To'] as const;

({ value: 5, max: 10, step: 0.5, name: 'rating', 'aria-valuetext': 'Five' }) satisfies SliderProps;
({ value: [1, 5], collision: 'stop', labels, names: ['min', 'max'] }) satisfies RangeSliderProps;

// @ts-expect-error the browser would start in the middle, so the value must be stated
({ max: 10 }) satisfies SliderProps;
// @ts-expect-error two values need a RangeSlider
({ value: [1, 5] }) satisfies SliderProps;
// @ts-expect-error a slider always has a value, so `required` does nothing
({ value: 5, required: true }) satisfies SliderProps;
// @ts-expect-error a form reset goes back to the first `value`
({ value: 5, defaultValue: 5 }) satisfies SliderProps;

// @ts-expect-error what happens when the thumbs meet must be stated
({ value: [1, 5], labels }) satisfies RangeSliderProps;
// @ts-expect-error a Field's label names the pair, so each thumb needs its own
({ value: [1, 5], collision: 'push' }) satisfies RangeSliderProps;
// @ts-expect-error one label for two thumbs
({ value: [1, 5], collision: 'push', labels: ['Price'] }) satisfies RangeSliderProps;
// @ts-expect-error one name for two values
({ value: [1, 5], collision: 'push', labels, name: 'price' }) satisfies RangeSliderProps;
// @ts-expect-error one value
({ value: 5, collision: 'push', labels }) satisfies RangeSliderProps;
// @ts-expect-error exactly two thumbs
({ value: [1, 5, 9], collision: 'push', labels }) satisfies RangeSliderProps;
