<script lang="ts">
	import { createRangeSlider } from '@jannabiforever/headless-ui/slider';
	import RangeInput from './RangeInput.svelte';
	import type { RangeSliderProps } from './types.js';

	let {
		value = $bindable(),
		min = 0,
		max = 100,
		step = 1,
		orientation = 'horizontal',
		collision,
		labels,
		valueTexts,
		names,
		form,
		disabled,
		'aria-invalid': invalid,
		class: className,
		...rest
	}: RangeSliderProps = $props();
	const slider = createRangeSlider(() => ({
		...rest,
		value,
		setValue: (next) => (value = next),
		min,
		max,
		step,
		orientation,
		collision,
		labels,
		valueTexts,
		names,
		form,
		disabled,
		'aria-invalid': invalid
	}));
</script>

<div
	{...rest}
	{...slider.props}
	class={['range-slider', className]}
	data-orientation={orientation}
	{@attach slider.attach}
>
	{#each slider.inputs as input, index (index)}
		<!-- The first one draws the track for both. -->
		<RangeInput
			{...input.props}
			fill={index === 0 ? slider.fractions : undefined}
			{@attach input.attach}
		/>
	{/each}
</div>

<style>
	.range-slider {
		position: relative;
		flex: none;
		width: 100%;
		touch-action: pan-y;
		user-select: none;
	}
	.range-slider[data-orientation='vertical'] {
		width: fit-content;
		height: 11rem;
		touch-action: pan-x;
	}
	.range-slider[data-orientation='vertical'] > :global(.slider) {
		height: 100%;
	}
	.range-slider:focus {
		outline: none;
	}
	.range-slider > :global(.slider) {
		pointer-events: none;
	}
	.range-slider > :global(.slider + .slider) {
		position: absolute;
		inset: 0;
	}
	/* Dimmed together, or the track would show through the second thumb. */
	.range-slider:has(> :global(.slider:disabled)) {
		opacity: 0.5;
	}
	.range-slider > :global(.slider:disabled) {
		opacity: 1;
	}
</style>
