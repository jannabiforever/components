<!-- A text field that searches the list, after a chip for each chosen option. -->
<script lang="ts" generics="const Entry extends ComboboxEntry">
	import {
		comboboxEntries,
		createMultiCombobox,
		type ComboboxEntry,
		type ComboboxItemOf
	} from '@jannabiforever/headless-ui/combobox';
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { Icon } from '../icon/index.js';
	import ComboboxPopup from './ComboboxPopup.svelte';
	import FormValue from './FormValue.svelte';
	import styles from './combobox.module.css';
	import type { MultiComboboxProps } from './types.js';

	let {
		value = $bindable([]),
		onvaluechange,
		options,
		empty,
		placeholder,
		size = 'default',
		item,
		highlight = 'first',
		matches,
		onsearch,
		name,
		form,
		required = false,
		removeLabel,
		class: className,
		...rest
	}: MultiComboboxProps<Entry> = $props();

	const entries = $derived(comboboxEntries(options));
	const id = $props.id();
	const initial = value;
	const control = inputControl(() => ({ ...rest, required }));
	const disabled = $derived(Boolean(control.props.disabled));

	function change(next: ComboboxItemOf<Entry>['value'][]) {
		value = next;
		onvaluechange?.(next);
	}
	const combobox = createMultiCombobox<ComboboxItemOf<Entry>>(() => ({
		id,
		options: entries,
		value,
		onvaluechange: change,
		afterChoose: 'stay',
		ends: 'wrap',
		highlight,
		disabled,
		matches,
		onsearch
	}));
	let input: HTMLInputElement;
</script>

<div
	class={[styles.box, 'chips', className]}
	data-size={size}
	{@attach combobox.popover.part}
	{@attach combobox.popover.anchor}
	onfocusout={combobox.onfocusout}
>
	{#each combobox.chosen as chosen (chosen.value)}
		<span class="chip">
			{chosen.label}
			<!-- Not a Tab stop: Backspace removes the last one, and choosing one again removes it. -->
			<button
				type="button"
				class={[styles.button, 'remove']}
				tabindex="-1"
				aria-label={removeLabel(chosen.label)}
				{disabled}
				onclick={() => {
					change(value.filter((one) => one !== chosen.value));
					input.focus();
				}}
			>
				<Icon name="x" />
			</button>
		</span>
	{/each}
	<input
		{...rest}
		{...control.props}
		{...combobox.inputAttributes}
		{@attach combobox.field}
		bind:this={input}
		type="text"
		class={styles.field}
		placeholder={value.length === 0 ? placeholder : undefined}
		required={undefined}
		aria-required={control.props.required ? true : undefined}
	/>
	<FormValue
		{value}
		{name}
		{form}
		required={Boolean(control.props.required)}
		{disabled}
		onfocus={() => input.focus()}
		onreset={() => (value = initial)}
	/>
</div>
<ComboboxPopup {combobox} {empty} {item} />

<style>
	.chips {
		padding-block: var(--ui-space);
	}
	.chips:has(> .chip) {
		padding-inline-start: var(--ui-space);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		padding-inline-start: calc(var(--ui-space) * 2);
		border-radius: var(--ui-radius-sm);
		background: var(--ui-muted);
		color: var(--ui-foreground);
		font-size: var(--ui-text-xs);
		overflow-wrap: anywhere;
	}
</style>
