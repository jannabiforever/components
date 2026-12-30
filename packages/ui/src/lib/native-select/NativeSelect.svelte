<script lang="ts" generics="const Entry extends NativeSelectEntry">
	import { untrack } from 'svelte';
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { Icon } from '../icon/index.js';
	import type {
		NativeSelectEntry,
		NativeSelectItem,
		NativeSelectProps,
		NativeSelectValue
	} from './types.js';

	let {
		options,
		value = $bindable(),
		onvaluechange,
		placeholder,
		size = 'default',
		dir,
		class: className,
		...rest
	}: NativeSelectProps<Entry> = $props();

	const control = inputControl(() => rest);
	const initial = untrack(() => value);
	// The value of the empty option. It prints as '', which `required` needs, even in server HTML, and
	// is still not equal to an option of yours whose value is ''.
	const nothing: readonly never[] = [];

	function choose(next: NativeSelectValue<Entry> | typeof nothing) {
		value = typeof next === 'object' ? undefined : next;
	}
</script>

<!-- `dir` goes here so that the chevron changes sides too. -->
<span class="native-select" {dir}>
	<select
		{...rest}
		{...control.props}
		class={['select', className]}
		data-size={size}
		data-placeholder={value === undefined ? '' : undefined}
		bind:value={() => value ?? nothing, choose}
		onchange={() => value !== undefined && onvaluechange?.(value)}
	>
		<!-- Always here: without it the browser would choose the first option by itself. -->
		<option value={nothing} disabled hidden selected={initial === undefined}>{placeholder}</option>
		{#each options as entry, index (index)}
			{#if 'items' in entry}
				<optgroup label={entry.label}>
					{#each entry.items as item (item.value)}{@render option(item)}{/each}
				</optgroup>
			{:else}
				{@render option(entry)}
			{/if}
		{/each}
	</select>
	<Icon name="chevron-down" />
</span>

{#snippet option(item: NativeSelectItem)}
	<!-- `selected` is what a form reset goes back to. -->
	<option value={item.value} disabled={item.disabled} selected={item.value === initial}>
		{item.label}
	</option>
{/snippet}

<style>
	.native-select {
		position: relative;
		display: inline-grid;
		align-items: center;
		max-width: 100%;
	}
	.native-select:has(> .select:disabled) {
		opacity: 0.5;
	}
	.native-select > :global(.icon) {
		position: absolute;
		inset-inline-end: calc(var(--ui-space) * 3);
		font-size: var(--ui-text-md);
		opacity: 0.5;
		pointer-events: none;
	}
	.select {
		appearance: none;
		box-sizing: border-box;
		min-width: 0;
		height: var(--ui-control-md);
		margin: 0;
		padding: 0 calc(var(--ui-space) * 3);
		padding-inline-end: calc(var(--ui-space) * 9);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: transparent;
		box-shadow: var(--ui-shadow-xs);
		color: inherit;
		font: inherit;
		/* iOS zooms the page when focusing text smaller than 1rem. */
		font-size: var(--ui-text-md);
		text-overflow: ellipsis;
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	@media (min-width: 48rem) {
		.select {
			font-size: var(--ui-text-sm);
		}
	}
	.select[data-size='sm'] {
		height: var(--ui-control-sm);
	}
	.select[data-placeholder] {
		color: var(--ui-muted-foreground);
	}
	.select:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.select[aria-invalid]:not([aria-invalid='false']) {
		border-color: var(--ui-destructive);
	}
	.select:disabled {
		cursor: not-allowed;
		/* The wrapper fades, and Safari would fade the text once more. */
		opacity: 1;
	}

	/* Some systems draw the list with these colours, on white unless told otherwise. */
	option,
	optgroup {
		background: var(--ui-popover);
		color: var(--ui-popover-foreground);
	}
	option:disabled {
		color: var(--ui-muted-foreground);
	}
</style>
