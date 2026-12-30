<script lang="ts">
	import type { SkeletonProps } from './types.js';

	let { class: className, ...rest }: SkeletonProps = $props();
</script>

<!-- A span, so it can also stand in for text inside a paragraph, heading or button. -->
<span {...rest} class={['skeleton', className]} aria-hidden="true"></span>

<style>
	.skeleton {
		display: block;
		box-sizing: border-box;
		border-radius: var(--ui-radius-md);
		background: var(--ui-muted);
	}
	/* Its own duration: --ui-duration* are for short transitions, and zero under reduced motion. */
	@media (prefers-reduced-motion: no-preference) {
		.skeleton {
			animation: pulse 2s var(--ui-ease) infinite;
		}
	}
	/* This mode removes backgrounds. */
	@media (forced-colors: active) {
		.skeleton {
			border: 1px solid CanvasText;
		}
	}
	@keyframes pulse {
		50% {
			opacity: 0.5;
		}
	}
</style>
