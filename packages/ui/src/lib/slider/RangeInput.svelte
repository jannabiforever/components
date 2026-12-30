<!-- The look of one range input. Not exported: Slider has one, and RangeSlider two. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		/**
		 * The thumbs the filled part runs between, from 0 to 1. Without the first it runs from the end
		 * of the track. Without `fill` the track is not drawn.
		 */
		fill?: readonly [from: number | undefined, to: number] | undefined;
	}
	let { fill, class: className, ...rest }: Props = $props();
</script>

<input
	{...rest}
	class={['slider', className]}
	data-orientation={rest['aria-orientation'] ?? 'horizontal'}
	data-track={fill ? '' : undefined}
	style:--_from={fill?.[0]}
	style:--_to={fill?.[1]}
/>

<style>
	.slider {
		--_size: 1rem;
		--_line: 0.375rem;
		--_accent: var(--ui-primary);
		--_rest: color-mix(in oklab, var(--ui-primary) 20%, transparent);
		--_surface: var(--ui-background);
		--_track: none;
		appearance: none;
		display: block;
		flex: none;
		box-sizing: border-box;
		width: 100%;
		height: var(--_size);
		margin: 0;
		background: transparent;
		touch-action: pan-y;
	}
	.slider[data-orientation='vertical'] {
		width: var(--_size);
		height: 11rem;
		writing-mode: vertical-lr;
		/* Puts the minimum at the bottom. */
		direction: rtl;
		touch-action: pan-x;
	}
	@media (pointer: coarse) {
		.slider {
			--_size: 1.5rem;
		}
	}
	@media (forced-colors: none) {
		.slider[aria-invalid]:not([aria-invalid='false']) {
			--_accent: var(--ui-destructive);
		}
	}

	.slider[data-track] {
		/* Invalid without --_from, which picks the 0% below. */
		--_start: calc(var(--_size) / 2 + (100% - var(--_size)) * var(--_from));
		--_end: calc(var(--_size) / 2 + (100% - var(--_size)) * var(--_to));
		--_track: linear-gradient(
			var(--_towards),
			var(--_rest) var(--_start, 0%),
			var(--_accent) var(--_start, 0%) var(--_end),
			var(--_rest) var(--_end)
		);
		--_towards: to right;
	}
	.slider[data-track]:dir(rtl) {
		--_towards: to left;
	}
	.slider[data-track][data-orientation='vertical'] {
		--_towards: to top;
	}

	/* One rule per engine: a browser drops a whole rule with a selector it does not know. */
	.slider::-webkit-slider-runnable-track {
		block-size: var(--_line);
		border-radius: var(--ui-radius-full);
		background: var(--_track);
	}
	.slider::-moz-range-track {
		block-size: var(--_line);
		border-radius: var(--ui-radius-full);
		background: var(--_track);
	}
	.slider::-webkit-slider-thumb {
		appearance: none;
		box-sizing: border-box;
		width: var(--_size);
		height: var(--_size);
		margin-block-start: calc((var(--_line) - var(--_size)) / 2);
		border: 1px solid var(--_accent);
		border-radius: var(--ui-radius-full);
		background: var(--_surface);
		box-shadow: var(--ui-shadow-sm);
	}
	.slider::-moz-range-thumb {
		box-sizing: border-box;
		width: var(--_size);
		height: var(--_size);
		border: 1px solid var(--_accent);
		border-radius: var(--ui-radius-full);
		background: var(--_surface);
		box-shadow: var(--ui-shadow-sm);
	}

	.slider:focus-visible {
		outline: none;
	}
	.slider:focus-visible::-webkit-slider-thumb {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.slider:focus-visible::-moz-range-thumb {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.slider:disabled {
		opacity: 0.5;
	}

	/* Forced colours would remove the gradient, so the track picks its own system colours. */
	@media (forced-colors: active) {
		.slider {
			--_accent: Highlight;
			--_rest: CanvasText;
			--_surface: Canvas;
			forced-color-adjust: none;
		}
	}
</style>
