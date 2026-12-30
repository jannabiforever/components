<script lang="ts">
	import { IconFrame } from '../icon/index.js';
	import { VisuallyHidden } from '../visually-hidden/index.js';
	import type { SpinnerProps } from './types.js';

	let { label, class: className, ...rest }: SpinnerProps = $props();
</script>

<span
	{...rest}
	role={label === null ? undefined : 'status'}
	aria-hidden={label === null ? 'true' : undefined}
	class={['spinner', className]}
>
	<IconFrame><path d="M21 12a9 9 0 1 1-9-9" /></IconFrame>
	{#if label !== null}<VisuallyHidden>{label}</VisuallyHidden>{/if}
</span>

<style>
	/* Takes its size from the icon inside, so a rule that sizes icons, as in Button, sizes the spinner too. */
	.spinner {
		position: relative;
		display: inline-flex;
		flex-shrink: 0;
		vertical-align: -0.125em;
	}
	.spinner > :global(svg) {
		/* Not a duration token: those are zero under reduced motion, which would freeze it. */
		animation: spin 1s linear infinite;
	}
	@keyframes spin {
		to {
			rotate: 1turn;
		}
	}

	/* Still has to look busy, so it fades in place instead of turning. */
	@media (prefers-reduced-motion: reduce) {
		.spinner > :global(svg) {
			animation: fade 2s ease-in-out infinite alternate;
		}
	}
	@keyframes fade {
		to {
			opacity: 0.4;
		}
	}
</style>
