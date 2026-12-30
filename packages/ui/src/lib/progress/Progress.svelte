<script lang="ts">
	import type { ProgressProps } from './types.js';

	let { value, label, class: className, ...rest }: ProgressProps = $props();

	const percent = $derived(value === null ? undefined : Math.min(Math.max(value || 0, 0), 100));
</script>

<!-- Not <progress>: Firefox does not transition its fill. -->
<div
	{...rest}
	aria-label={label}
	role="progressbar"
	aria-valuemin="0"
	aria-valuemax="100"
	aria-valuenow={percent}
	data-state={percent === undefined ? 'indeterminate' : 'known'}
	class={['progress', className]}
>
	<div class="fill" style:inline-size={percent === undefined ? undefined : `${percent}%`}></div>
</div>

<style>
	.progress {
		box-sizing: border-box;
		inline-size: 100%;
		block-size: calc(var(--ui-space) * 2);
		overflow: hidden;
		border-radius: var(--ui-radius-full);
		background: color-mix(in oklab, var(--ui-primary) 20%, transparent);
	}
	.fill {
		block-size: 100%;
		border-radius: inherit;
		background: var(--ui-primary);
	}
	.progress[data-state='known'] .fill {
		transition: inline-size var(--ui-duration-slow) var(--ui-ease);
	}

	/* At rest the strip touches neither end, so it does not read as an amount when it holds still. */
	.progress[data-state='indeterminate'] .fill {
		margin-inline: 30%;
	}
	@media (prefers-reduced-motion: no-preference) {
		.progress[data-state='indeterminate'] .fill {
			/* Its own duration: --ui-duration* is for one-off changes. */
			animation: slide 1.5s ease-in-out infinite;
		}
		.progress[data-state='indeterminate'] .fill:dir(rtl) {
			animation-direction: reverse;
		}
	}
	/* From just outside one end to just outside the other. */
	@keyframes slide {
		from {
			transform: translateX(-175%);
		}
		to {
			transform: translateX(175%);
		}
	}

	/* This mode removes other backgrounds. */
	@media (forced-colors: active) {
		.progress {
			border: 1px solid CanvasText;
		}
		.fill {
			background: Highlight;
		}
	}
</style>
