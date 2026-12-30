<script lang="ts">
	import type { AttachmentGroupProps } from './types.js';

	let {
		keyboard,
		label,
		class: className,
		children,
		onfocusin,
		...rest
	}: AttachmentGroupProps = $props();

	/** Chromium leaves a focused item as it is when part of it already shows, so finish the scroll. */
	function reveal(event: FocusEvent & { currentTarget: HTMLDivElement }) {
		onfocusin?.(event);
		const { target, currentTarget } = event;
		if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
		const item = [...currentTarget.children].find((child) => child.contains(target));
		item?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}
</script>

<!--
	The tabindex is always written out: Firefox makes any scrolling box a Tab stop, Chromium only one
	with nothing focusable inside, and Safari none.
-->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	{...rest}
	role="group"
	aria-label={label}
	tabindex={keyboard === 'row' ? 0 : -1}
	class={['group', className]}
	onfocusin={reveal}
>
	{@render children()}
</div>

<style>
	@property --_fade-start {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}

	@property --_fade-end {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}

	.group {
		display: flex;
		gap: 0.75rem;
		/* Room for the focus rings of the items, which the scrolling box would cut off. */
		padding: 0.25rem;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-padding-inline: 0.25rem;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}

	.group > :global([data-attachment]) {
		flex-shrink: 0;
		scroll-snap-align: start;
	}

	/*
		Keep the focused item clear of the faded edges, and do not snap, which would pull the row back to
		the start of an earlier item.
	*/
	.group:has(:global(:focus-visible)) {
		scroll-padding-inline: 2rem;
		scroll-snap-type: none;
	}

	.group:focus-visible {
		border-radius: var(--ui-radius-md);
		outline: 2px solid var(--ui-ring);
	}

	/*
		Fade only the side that has more to show. Without scroll timelines there is no fade, and when
		everything fits the timeline is inactive, so there is none either.
	*/
	@supports (animation-timeline: scroll(self inline)) {
		.group {
			--_fade-side: right;

			mask-image: linear-gradient(
				to var(--_fade-side),
				transparent,
				#000 var(--_fade-start),
				#000 calc(100% - var(--_fade-end)),
				transparent
			);
			animation: fade-edges linear both;
			animation-timeline: scroll(self inline);
		}

		.group:dir(rtl) {
			--_fade-side: left;
		}
	}

	@keyframes fade-edges {
		0% {
			--_fade-start: 0px;
			--_fade-end: 2rem;
		}
		15%,
		85% {
			--_fade-start: 2rem;
			--_fade-end: 2rem;
		}
		100% {
			--_fade-start: 2rem;
			--_fade-end: 0px;
		}
	}
</style>
