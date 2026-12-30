<!-- A button that shows the chosen option, and opens a list with a search field above it. -->
<script lang="ts" generics="const Entry extends ComboboxEntry">
	import {
		comboboxEntries,
		createCombobox,
		type ComboboxEntry,
		type ComboboxItemOf
	} from '@jannabiforever/headless-ui/combobox';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import { Icon } from '../icon/index.js';
	import ComboboxPopup from './ComboboxPopup.svelte';
	import FormValue from './FormValue.svelte';
	import styles from './combobox.module.css';
	import type { PopupComboboxProps } from './types.js';

	let {
		value = $bindable(),
		onvaluechange,
		options,
		empty,
		placeholder,
		searchLabel,
		size = 'default',
		item,
		highlight = 'first',
		matches,
		onsearch,
		name,
		form,
		required = false,
		class: className,
		...rest
	}: PopupComboboxProps<Entry> = $props();

	const entries = $derived(comboboxEntries(options));
	const id = $props.id();
	const initial = value;
	const control = buttonControl({ role: 'combobox', labelClick: 'focus' }, () => ({
		...rest,
		required
	}));
	const disabled = $derived(Boolean(control.props.disabled));
	const isRequired = $derived(String(control.props['aria-required']) === 'true');
	const combobox = createCombobox<ComboboxItemOf<Entry>>(() => ({
		id,
		options: entries,
		value,
		onvaluechange(next) {
			value = next;
			onvaluechange?.(next);
		},
		field: 'search',
		again: 'keep',
		ends: 'wrap',
		highlight,
		disabled,
		matches,
		onsearch
	}));
	let trigger: HTMLButtonElement;
</script>

<div class="wrapper">
	<button
		{...rest}
		{...control.props}
		role="combobox"
		aria-haspopup="dialog"
		aria-expanded={combobox.popover.isOpen}
		{@attach combobox.popover.part}
		{@attach combobox.popover.anchor}
		bind:this={trigger}
		type="button"
		class={[styles.box, 'trigger', className]}
		data-size={size}
		onclick={() => {
			// Safari does not focus a clicked button, and focus comes back to what had it.
			if (!combobox.popover.isOpen) trigger.focus();
			combobox.toggle();
		}}
		onkeydown={combobox.openOnArrow}
	>
		<span class={['value', value === undefined && 'placeholder']}>
			{combobox.chosen[0]?.label ?? placeholder}
		</span>
		<Icon name="chevrons-up-down" />
	</button>
	<FormValue
		value={value === undefined ? [] : [value]}
		{name}
		{form}
		required={isRequired}
		{disabled}
		onfocus={() => trigger.focus()}
		onreset={() => (value = initial)}
	/>
</div>
<ComboboxPopup {combobox} {empty} {item} label={searchLabel}>
	{#snippet search()}
		<div class="search">
			<Icon name="search" />
			<!-- svelte-ignore a11y_autofocus (opening it is asking to search) -->
			<input
				aria-label={searchLabel}
				placeholder={searchLabel}
				{...combobox.inputAttributes}
				{@attach combobox.field}
				type="text"
				class={styles.field}
				autofocus
			/>
		</div>
	{/snippet}
</ComboboxPopup>

<style>
	.wrapper {
		position: relative;
	}
	.trigger {
		flex-wrap: nowrap;
		justify-content: space-between;
	}
	.trigger > :global(.icon),
	.search > :global(.icon) {
		flex: none;
		opacity: 0.5;
	}
	.value {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.placeholder {
		color: var(--ui-muted-foreground);
	}
	.search {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		height: var(--ui-control-md);
		padding: 0 calc(var(--ui-space) * 3);
		border-bottom: 1px solid var(--ui-border);
	}
</style>
