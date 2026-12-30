<!-- The look that Command and CommandDialog share. Not exported. -->
<script lang="ts" generics="Item extends CommandItem">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import {
		createCommand,
		isListGroup,
		type ListEntries
	} from '@jannabiforever/headless-ui/command';
	import { Icon } from '../icon/index.js';
	import type { CommandBaseProps, CommandItem } from './types.js';

	let {
		commands,
		onchoose,
		label,
		empty,
		loading,
		placeholder,
		query = $bindable(''),
		item,
		matcher,
		ends = 'wrap',
		input = {},
		onsearch,
		end
	}: CommandBaseProps<Item> & {
		commands: ListEntries<Item>;
		onchoose: (command: Item) => void;
		query?: string | undefined;
		onsearch?: ((query: string) => void) | undefined;
		/** Attributes for the text field. */
		input?: HTMLInputAttributes | undefined;
		/** Goes after the text field. */
		end?: Snippet | undefined;
	} = $props();

	const id = $props.id();
	const command = createCommand<Item>(() => ({
		id,
		commands,
		query,
		onquery(text) {
			query = text;
			onsearch?.(text);
		},
		onchoose,
		ends,
		matcher,
		loading: loading !== undefined
	}));
	const message = $derived({ ready: '', loading, empty }[command.status]);
</script>

<div class="search">
	<Icon name="search" />
	<input
		{...input}
		{...command.inputAttributes}
		type="text"
		aria-label={label}
		{placeholder}
		class="field"
	/>
	{@render end?.()}
</div>
<!-- Always there, because a screen reader only reads changes inside something it knows. -->
<div class="message" role="status">{message}</div>
<div class="list" {...command.listAttributes} aria-label={label} {@attach command.scroller}>
	<!-- Unkeyed groups: two may have the same label. -->
	{#each command.entries as entry, index}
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

{#snippet option(one: Item)}
	<div class="option" {...command.itemAttributes(one)}>
		<span class="text">{#if item}{@render item(one)}{:else}{one.label}{/if}</span>
		{#if one.shortcut !== undefined}<span class="shortcut">{one.shortcut}</span>{/if}
	</div>
{/snippet}

<style>
	.search {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		padding-inline: calc(var(--ui-space) * 3);
		border-block-end: 1px solid var(--ui-border);
	}
	.search > :global(.icon) {
		opacity: 0.5;
	}
	/* The menu around it shows the focus. */
	.field {
		flex: 1;
		box-sizing: border-box;
		min-width: 0;
		height: var(--ui-control-lg);
		padding: 0;
		border: 0;
		outline: 0;
		background: transparent;
		color: inherit;
		font: inherit;
	}
	.field::placeholder {
		color: var(--ui-muted-foreground);
		opacity: 1;
	}
	.message:not(:empty) {
		padding: calc(var(--ui-space) * 6) calc(var(--ui-space) * 3);
		color: var(--ui-muted-foreground);
		text-align: center;
	}
	.list {
		flex: 1;
		box-sizing: border-box;
		min-height: 0;
		max-height: 18.75rem;
		overflow: hidden auto;
		overscroll-behavior: contain;
	}
	.list:not(:empty):has(.option) {
		padding: var(--ui-space);
	}
	.list:focus-visible {
		outline: none;
	}
	.group + :is(.group, .option),
	.option + .group {
		margin-block-start: var(--ui-space);
	}
	.group:not(:first-child) {
		padding-block-start: var(--ui-space);
		border-block-start: 1px solid var(--ui-border);
	}
	.label {
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		font-weight: 500;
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
		display: inline-flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.shortcut {
		flex-shrink: 0;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		letter-spacing: 0.1em;
	}
	/* Keeps the shape visible where the system replaces colours. */
	@media (forced-colors: active) {
		.option:global([data-active]) {
			outline: 2px solid Highlight;
			outline-offset: -2px;
		}
	}
</style>
