<!-- A text field that shows the chosen option and searches the list. -->
<script lang="ts" generics="const Entry extends ComboboxEntry">
	import {
		comboboxEntries,
		createCombobox,
		type ComboboxEntry,
		type ComboboxItemOf
	} from '@jannabiforever/headless-ui/combobox';
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { Icon } from '../icon/index.js';
	import ComboboxPopup from './ComboboxPopup.svelte';
	import FormValue from './FormValue.svelte';
	import styles from './combobox.module.css';
	import type { ComboboxProps } from './types.js';

	let {
		value = $bindable(),
		onvaluechange,
		options,
		empty,
		size = 'default',
		item,
		highlight = 'first',
		matches,
		onsearch,
		name,
		form,
		required = false,
		clearLabel,
		class: className,
		...rest
	}: ComboboxProps<Entry> = $props();

	const entries = $derived(comboboxEntries(options));
	const id = $props.id();
	const initial = value;
	const control = inputControl(() => ({ ...rest, required }));
	const disabled = $derived(Boolean(control.props.disabled));
	const combobox = createCombobox<ComboboxItemOf<Entry>>(() => ({
		id,
		options: entries,
		value,
		onvaluechange(next) {
			value = next;
			onvaluechange?.(next);
		},
		field: 'value',
		emptied: 'clear',
		again: 'keep',
		ends: 'wrap',
		highlight,
		disabled,
		matches,
		onsearch
	}));
	let input: HTMLInputElement;
</script>

<div
	class={[styles.box, className]}
	data-size={size}
	{@attach combobox.popover.part}
	{@attach combobox.popover.anchor}
	onfocusout={combobox.onfocusout}
>
	<input
		{...rest}
		{...control.props}
		{...combobox.inputAttributes}
		{@attach combobox.field}
		bind:this={input}
		type="text"
		class={styles.field}
		required={undefined}
		aria-required={control.props.required ? true : undefined}
	/>
	{#if clearLabel !== undefined && value !== undefined && !disabled}
		<button
			type="button"
			class={styles.button}
			aria-label={clearLabel}
			onclick={() => combobox.clear()}
		>
			<Icon name="x" />
		</button>
	{/if}
	<!-- Only for the pointer: the field says that it opens a list, and opens it with the arrow keys. -->
	<button
		type="button"
		class={styles.button}
		tabindex="-1"
		aria-hidden="true"
		{disabled}
		onclick={() => {
			input.focus();
			combobox.toggle();
		}}
	>
		<Icon name="chevron-down" />
	</button>
	<FormValue
		value={value === undefined ? [] : [value]}
		{name}
		{form}
		required={Boolean(control.props.required)}
		{disabled}
		onfocus={() => input.focus()}
		onreset={() => (value = initial)}
	/>
</div>
<ComboboxPopup {combobox} {empty} {item} />
