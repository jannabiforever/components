<script lang="ts">
	import { createDatePicker, dateText } from '@jannabiforever/headless-ui/date-picker';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import { Button } from '../button/index.js';
	import { Calendar } from '../calendar/index.js';
	import { Icon } from '../icon/index.js';
	import styles from './date-picker.module.css';
	import PickerPanel from './PickerPanel.svelte';
	import type { DatePickerProps } from './types.js';

	const uid = $props.id();
	let {
		value = $bindable(),
		placeholder,
		name,
		repick,
		afterPick = 'close',
		locale,
		today,
		min,
		max,
		unavailable,
		month,
		months,
		weekStartsOn,
		weeks,
		caption,
		outsideDays,
		weekNumbers,
		cellSize,
		day,
		variant = 'outline',
		class: className,
		...rest
	}: DatePickerProps = $props();

	const picker = createDatePicker(() => ({
		value,
		onvaluechange: (next) => (value = next),
		afterPick
	}));
	// Clicking the label would open the calendar, so it only moves focus.
	const control = buttonControl({ role: 'button', labelClick: 'focus' }, () => rest);
	const id = $derived(control.props.id ?? uid);
	const text = $derived(dateText(locale));
</script>

<Button
	{...rest}
	{...control.props}
	{id}
	{variant}
	class={[styles.trigger, className]}
	aria-haspopup="dialog"
	data-empty={value === undefined ? '' : undefined}
	{@attach picker.popover.trigger}
	{@attach picker.resetWithForm}
>
	<Icon name="calendar" data-icon="inline-start" />
	<span class={styles.text}>{value === undefined ? placeholder : text.format(value)}</span>
</Button>
{#if name}
	<input
		type="hidden"
		{name}
		form={rest.form}
		disabled={control.props.disabled}
		value={value ?? ''}
	/>
{/if}

<PickerPanel
	of={picker.popover}
	focusDay={picker.focusDay}
	labelledby={control.props['aria-labelledby'] ?? id}
>
	<Calendar
		class={styles.calendar}
		bind:value={() => value, picker.pick}
		month={value === undefined ? month : undefined}
		disabled={unavailable}
		{...{ repick, locale, today, min, max, months, weekStartsOn, weeks }}
		{...{ caption, outsideDays, weekNumbers, cellSize, day }}
	/>
</PickerPanel>
