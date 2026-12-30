<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/tabs';
	import type { TabsTriggerProps } from '@jannabiforever/headless-ui/tabs';

	let { class: className, ...rest }: TabsTriggerProps<Value> = $props();
</script>

<Headless.Trigger {...rest} class={['ui-tabs-trigger', className]} />

<style>
	/* Global because the element is rendered by the headless part. */
	:global(.ui-tabs-trigger) {
		position: relative;
		display: inline-flex;
		flex: 1 0 auto;
		align-items: center;
		justify-content: center;
		gap: calc(var(--ui-space) * 1.5);
		margin: 0;
		padding: var(--ui-space) calc(var(--ui-space) * 2);
		border: 1px solid transparent;
		border-radius: var(--ui-radius-md);
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		line-height: 1.25rem;
		white-space: nowrap;
		transition:
			color var(--ui-duration) var(--ui-ease),
			background-color var(--ui-duration) var(--ui-ease);
	}
	:global(.ui-tabs-list[aria-orientation='vertical'] .ui-tabs-trigger) {
		justify-content: start;
	}
	:global(.ui-tabs-trigger:hover),
	:global(.ui-tabs-trigger[aria-selected='true']) {
		color: var(--ui-foreground);
	}
	:global(.ui-tabs-trigger:disabled),
	:global(.ui-tabs-trigger[aria-disabled='true']) {
		color: inherit;
		opacity: 0.5;
	}
	/* Inside the edge, because a list that scrolls would cut off an outer ring. */
	:global(.ui-tabs-trigger:focus-visible) {
		outline: 2px solid var(--ui-ring);
		outline-offset: -2px;
	}
	:global(.ui-tabs-list[data-variant='filled'] .ui-tabs-trigger[aria-selected='true']) {
		border-color: var(--ui-border);
		background: var(--ui-background);
		box-shadow: var(--ui-shadow-sm);
	}
	:global(.ui-tabs-list[data-variant='line'] .ui-tabs-trigger[aria-selected='true'])::after {
		content: '';
		position: absolute;
		background: currentColor;
	}
	:global(.ui-tabs-list[data-variant='line'][aria-orientation='horizontal'] .ui-tabs-trigger)::after {
		inset: auto 0 0;
		height: 2px;
	}
	:global(.ui-tabs-list[data-variant='line'][aria-orientation='vertical'] .ui-tabs-trigger)::after {
		inset-block: 0;
		inset-inline-end: 0;
		width: 2px;
	}
	/* Forced colours remove backgrounds and shadows, so the selected tab needs a border there. */
	@media (forced-colors: active) {
		:global(.ui-tabs-trigger[aria-selected='true']) {
			border-color: Highlight;
		}
	}
</style>
