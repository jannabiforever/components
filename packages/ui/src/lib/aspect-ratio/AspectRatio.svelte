<script lang="ts">
	import type { AspectRatioProps } from './types.js';

	let { ratio, style, children, ...rest }: AspectRatioProps = $props();

	// CSS ignores an invalid ratio and the box silently takes its content's height,
	// so say so instead. `width / height` of an image that has not loaded is NaN.
	const checkedRatio = $derived.by(() => {
		if (Number.isFinite(ratio) && ratio > 0) return ratio;
		throw new RangeError(`AspectRatio: \`ratio\` must be a positive, finite number, got ${ratio}`);
	});
</script>

<!-- The outer element takes any stretching by a flex or grid parent, so the inner one keeps its ratio. -->
<div class="frame">
	<div {...rest} class={['box', rest.class]} {style} style:aspect-ratio={checkedRatio}>
		{@render children?.()}
	</div>
</div>

<style>
	.frame {
		width: 100%;
	}

	.box {
		position: relative;
		/* By default a box with an aspect ratio grows to fit taller content. */
		min-height: 0;
	}
</style>
