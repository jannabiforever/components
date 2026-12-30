<script lang="ts" generics="Value extends AccordionValue">
	import { accordionItem, type AccordionValue } from '@jannabiforever/headless-ui/accordion';
	import { Icon } from '../icon/index.js';
	import type { AccordionItemProps } from './types.js';

	let {
		of,
		value,
		disabled,
		title,
		children,
		class: className,
		...rest
	}: AccordionItemProps<Value> = $props();

	const id = $props.id();
	const item = accordionItem(id, () => ({ of, value, disabled }));
</script>

<div {...rest} data-open={item.open ? '' : undefined} class={['item', className]}>
	<svelte:element this={`h${item.headingLevel}`} class="heading">
		<button {...item.trigger} class="trigger">
			<span class="title">
				{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}
			</span>
			<Icon name="chevron-down" class="chevron" />
		</button>
	</svelte:element>
	<div {...item.panel} class="panel">
		<div class="clip">
			<div class="content">{@render children()}</div>
		</div>
	</div>
</div>

<style>
	.item:not(:last-child) {
		border-bottom: 1px solid var(--ui-border);
	}
	.heading {
		margin: 0;
		font: inherit;
	}
	.trigger {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 4);
		box-sizing: border-box;
		width: 100%;
		margin: 0;
		padding: calc(var(--ui-space) * 4) var(--_inset, 0);
		border: 0;
		border-radius: var(--ui-radius-md);
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		line-height: 1.45;
		text-align: start;
		cursor: pointer;
	}
	.trigger:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.trigger:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.trigger[aria-disabled='true'] {
		cursor: default;
	}
	@media (hover: hover) {
		.trigger:not(:disabled, [aria-disabled='true']):hover .title {
			text-decoration: underline;
			text-underline-offset: 4px;
		}
	}
	.trigger > :global(.chevron) {
		margin-top: 2px;
		font-size: var(--ui-text-md);
		color: var(--ui-muted-foreground);
		transition: rotate var(--ui-duration) var(--ui-ease);
	}
	.item[data-open] .trigger > :global(.chevron) {
		rotate: 180deg;
	}

	/* The open row is as tall as the content, so the height can move without measuring it. */
	.panel:not([hidden]),
	.panel[hidden='until-found'] {
		display: grid;
		grid-template-rows: 1fr;
		transition:
			grid-template-rows var(--ui-duration) var(--ui-ease),
			/* Keeps the content painted until it is closed. */
			content-visibility var(--ui-duration) allow-discrete;
	}
	.panel[hidden='until-found'] {
		grid-template-rows: 0fr;
	}
	.clip {
		min-height: 0;
		overflow: hidden;
	}
	.content {
		padding: 0 var(--_inset, 0) calc(var(--ui-space) * 4);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
	}
</style>
