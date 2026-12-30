<!-- The list that every combobox shares. Not exported. -->
<script lang="ts" generics="Item extends ComboboxItem">
	import type { Snippet } from 'svelte';
	import {
		isListGroup,
		type ComboboxHandle,
		type ComboboxItem
	} from '@jannabiforever/headless-ui/combobox';
	import * as Popover from '@jannabiforever/headless-ui/popover';
	import { Icon } from '../icon/index.js';
	import styles from './combobox.module.css';

	let {
		combobox,
		empty,
		item,
		search,
		label
	}: {
		combobox: ComboboxHandle<Item>;
		empty: string;
		item: Snippet<[item: Item]> | undefined;
		/** Goes above the list. */
		search?: Snippet | undefined;
		/** Makes it a dialog with this name. */
		label?: string | undefined;
	} = $props();

	const id = $props.id();
</script>

<Popover.Content
	of={combobox.popover}
	class={styles.popup}
	role={label === undefined ? undefined : 'dialog'}
	aria-label={label}
	align="start"
	gap={4}
	onfocusout={combobox.onfocusout}
>
	{@render search?.()}
	<!-- Always there, because a screen reader only reads changes inside something it knows. -->
	<div class="empty" role="status">{combobox.entries.length === 0 ? empty : ''}</div>
	<div class="list" {...combobox.listAttributes} {@attach combobox.list.keepInView}>
		<!-- Unkeyed groups: two may have the same label. -->
		{#each combobox.entries as entry, index}
			{#if isListGroup(entry)}
				<div class="group" role="group" aria-labelledby="{id}-{index}">
					<div class="label" id="{id}-{index}">{entry.label}</div>
					{#each entry.items as one (one.value)}{@render option(one)}{/each}
				</div>
			{:else}
				{@render option(entry)}
			{/if}
		{/each}
	</div>
</Popover.Content>

{#snippet option(one: Item)}
	{const attributes = $derived(combobox.itemAttributes(one))}
	<div class="option" {...attributes}>
		<span class="text">{#if item}{@render item(one)}{:else}{one.label}{/if}</span>
		{#if attributes['aria-selected']}<Icon name="check" />{/if}
	</div>
{/snippet}

<style>
	.list {
		flex: 1;
		min-height: 0;
		padding: var(--ui-space);
		overflow: hidden auto;
		overscroll-behavior: contain;
	}
	.empty:empty,
	.empty:not(:empty) + .list {
		padding: 0;
	}
	.empty {
		padding: calc(var(--ui-space) * 6) calc(var(--ui-space) * 3);
		color: var(--ui-muted-foreground);
		text-align: center;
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
	.text {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* Keeps the shape visible where the system replaces colours. */
	@media (forced-colors: active) {
		.option:global([data-active]) {
			outline: 2px solid Highlight;
			outline-offset: -2px;
		}
	}
</style>
