import type {
	RangeSliderOptions,
	SliderCollision,
	SliderOrientation,
	SliderRange
} from '@jannabiforever/headless-ui/slider';
import type { HTMLAttributes } from 'svelte/elements';

export interface SliderLook {
	/** 0 if not given. */
	min?: number | undefined;
	/** 100 if not given. */
	max?: number | undefined;
	/** 1 if not given. The thumb only stops at `min` plus a number of steps. */
	step?: number | undefined;
	/** A vertical slider has its minimum at the bottom. */
	orientation?: SliderOrientation | undefined;
	disabled?: boolean | undefined;
}

/** `role`, `children` and `aria-orientation` are set by the slider. */
type Taken = 'role' | 'children' | 'aria-orientation' | 'defaultValue' | 'defaultvalue';

/** Only the attributes that do something on a range input. `required` does not. */
export interface SliderProps extends Omit<HTMLAttributes<HTMLInputElement>, Taken>, SliderLook {
	/** A form reset goes back to the first value. */
	value: number;
	name?: string | undefined;
	/** The id of the form, if the slider is outside it. */
	form?: string | undefined;
}

export interface RangeSliderProps
	extends Omit<HTMLAttributes<HTMLDivElement>, Taken>,
		SliderLook,
		Pick<RangeSliderOptions, 'labels' | 'valueTexts' | 'names' | 'form'> {
	/** The lower and the upper value. A form reset goes back to the first ones. */
	value: SliderRange;
	/** A thumb moved into the other one stops there (`stop`), or takes it along (`push`). */
	collision: SliderCollision;
}
