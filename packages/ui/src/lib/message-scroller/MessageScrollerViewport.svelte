<script lang="ts" generics="Id extends string">
	import type { MessageScrollerViewportProps } from './types.js';

	let { of, children, class: className, ...rest }: MessageScrollerViewportProps<Id> = $props();
</script>

<div {...rest} {...of.viewport} class={['viewport', className]}>{@render children()}</div>

<style>
	.viewport {
		flex: 1;
		min-height: 0;
		overflow-x: hidden;
		overflow-y: auto;
		/* Reaching the edge should not scroll the page behind. */
		overscroll-behavior: contain;
		scrollbar-width: thin;
	}
	.viewport:focus-visible {
		/* Inside, because the frame clips. */
		outline: 2px solid var(--ui-ring);
		outline-offset: -2px;
	}
	/* Without scripts nothing would show it again. */
	@media (scripting: enabled) {
		.viewport[data-pending-scroll] {
			visibility: hidden;
		}
	}
</style>
