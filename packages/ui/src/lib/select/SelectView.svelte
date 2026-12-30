<!-- The look that Select and MultiSelect share. Not exported. -->
<script lang="ts" generics="Item extends SelectItem">
	import type { Snippet } from 'svelte';
	import type { ButtonControlProps } from '@jannabiforever/headless-ui/field';
	import { isListGroup, type ListEntries, type Select, type SelectItem } from '@jannabiforever/headless-ui/select';
	import { Icon } from '../icon/index.js';
	import type { SelectBaseProps } from './types.js';

	let {
		select,
		control,
		summary,
		onreset,
		options,
		placeholder,
		size = 'default',
		item,
		name,
		form,
		required: _,
		class: className,
		...rest
	}: SelectBaseProps<Item> & {
		options: ListEntries<Item>;
		select: Select<Item>;
		control: ButtonControlProps<'combobox'>;
		summary: Snippet<[chosen: Item[], item: SelectBaseProps<Item>['item']]>;
		onreset: () => void;
	} = $props();

	const id = $props.id();
	// A Field can ask for this too.
	const required = $derived(control['aria-required'] === true || control['aria-required'] === 'true');
	let trigger = $state<HTMLButtonElement>();

	function followReset(element: HTMLSelectElement) {
		const owner = element.form;
		owner?.addEventListener('reset', onreset);
		return () => owner?.removeEventListener('reset', onreset);
	}
</script>

<span class="select">
	<button
		{...rest}
		{...control}
		{...select.triggerAttributes}
		role="combobox"
		{@attach select.trigger}
		bind:this={trigger}
		type="button"
		class={['trigger', className]}
		data-size={size}
		data-placeholder={select.chosen.length === 0 ? '' : undefined}
	>
		<span class="value">
			{#if select.chosen.length}{@render summary(select.chosen, item)}{:else}{placeholder}{/if}
		</span>
		<Icon name="chevron-down" />
	</button>
	{#if name !== undefined || required}
		<!-- Takes part in the form for us: the browser checks `required` and points its message here. -->
		<select
			class="field"
			{name}
			{form}
			{required}
			disabled={control.disabled}
			multiple
			tabindex="-1"
			aria-hidden="true"
			onfocus={() => trigger?.focus()}
			{@attach followReset}
		>
			{#each select.chosen as { value } (value)}<option {value} selected></option>{/each}
		</select>
	{/if}
</span>

<!-- Spans, so that a select may stand in a paragraph or a label. -->
<span class="list" {...select.listAttributes} {@attach select.popup} {@attach select.keepInView}>
	{#each options as entry, index (index)}
		{#if isListGroup(entry)}
			<span class="group" role="group" aria-labelledby="{id}-{index}">
				<span class="label" id="{id}-{index}">{entry.label}</span>
				{#each entry.items as one (one.value)}{@render option(one)}{/each}
			</span>
		{:else}
			{@render option(entry)}
		{/if}
	{/each}
</span>

{#snippet option(one: Item)}
	{const attributes = $derived(select.itemAttributes(one))}
	<span class="option" {...attributes}>
		<span class="value">{#if item}{@render item(one)}{:else}{one.label}{/if}</span>
		{#if attributes['aria-selected']}<Icon name="check" />{/if}
	</span>
{/snippet}

<style>
	.select {
		position: relative;
		display: inline-flex;
		max-width: 100%;
	}
	.trigger {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
		height: var(--ui-control-md);
		padding: 0 calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
		box-shadow: var(--ui-shadow-xs);
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	.trigger[data-size='sm'] {
		height: var(--ui-control-sm);
	}
	.trigger[data-placeholder] {
		color: var(--ui-muted-foreground);
	}
	.trigger:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.trigger[aria-invalid='true'] {
		border-color: var(--ui-destructive);
	}
	.trigger:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.trigger > :global(.icon) {
		opacity: 0.5;
	}
	.value {
		display: inline-flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Under the button, so that the browser's message appears there. */
	.field {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		opacity: 0;
		pointer-events: none;
	}

	/* The button is the anchor, because it opens the list. */
	.list {
		inset: auto;
		position-area: block-end span-inline-end;
		position-try-fallbacks:
			flip-block,
			flip-inline,
			flip-block flip-inline,
			--_select-short-below,
			--_select-short-above;
		box-sizing: border-box;
		min-width: anchor-size(width);
		max-width: calc(100vw - var(--ui-space) * 4);
		max-height: 24rem;
		margin: var(--ui-space) 0;
		padding: var(--ui-space);
		overflow: hidden auto;
		overscroll-behavior: contain;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		background: var(--ui-popover);
		color: var(--ui-popover-foreground);
		font-size: var(--ui-text-sm);
		box-shadow: var(--ui-shadow-md);
	}
	.list:popover-open {
		display: block;
		transition: opacity var(--ui-duration-fast) var(--ui-ease);
	}
	@starting-style {
		.list:popover-open {
			opacity: 0;
		}
	}
	/* Where neither side has room for all of it, scroll in what there is. */
	@position-try --_select-short-below {
		position-area: block-end span-inline-end;
		min-height: 8rem;
		max-height: calc(100% - var(--ui-space) * 2);
	}
	@position-try --_select-short-above {
		position-area: block-start span-inline-end;
		min-height: 8rem;
		max-height: calc(100% - var(--ui-space) * 2);
	}
	.group,
	.label {
		display: block;
	}
	.group:not(:first-child) {
		margin-top: var(--ui-space);
		padding-top: var(--ui-space);
		border-top: 1px solid var(--ui-border);
	}
	.label {
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
	}
	.option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		border-radius: var(--ui-radius-sm);
		cursor: default;
		user-select: none;
	}
	.option:global([data-active]) {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}
	.option[aria-disabled] {
		opacity: 0.5;
	}
	/* Keeps the shape visible where the system replaces colours. */
	@media (forced-colors: active) {
		.option:global([data-active]) {
			outline: 2px solid Highlight;
			outline-offset: -2px;
		}
	}
</style>
