<script lang="ts">
	import { createSlider } from '@jannabiforever/headless-ui/slider';
	import RangeInput from './RangeInput.svelte';
	import type { SliderProps } from './types.js';

	let {
		value = $bindable(),
		min = 0,
		max = 100,
		step = 1,
		orientation = 'horizontal',
		...rest
	}: SliderProps = $props();
	const slider = createSlider(() => ({
		...rest,
		value,
		setValue: (next) => (value = next),
		min,
		max,
		step,
		orientation
	}));
</script>

<RangeInput {...rest} {...slider.props} fill={[undefined, slider.fraction]} {@attach slider.attach} />
