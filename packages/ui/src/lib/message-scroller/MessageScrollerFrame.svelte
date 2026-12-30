<!--
@component
Holds the viewport and its buttons. It fills its parent, so the parent needs a limited height.
-->
<script lang="ts">
	import type { MessageScrollerFrameProps } from './types.js';

	let { children, class: className, ...rest }: MessageScrollerFrameProps = $props();
</script>

<div {...rest} class={['frame', className]}>{@render children()}</div>

<style>
	.frame {
		position: relative;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		min-height: 0;
		overflow: hidden;
	}
</style>
