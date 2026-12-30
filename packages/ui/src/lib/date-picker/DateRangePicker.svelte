<script lang="ts">
	import { emptyRange } from '@jannabiforever/headless-ui/calendar';
	import { createDateRangePicker, dateText } from '@jannabiforever/headless-ui/date-picker';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import { Button } from '../button/index.js';
	import { RangeCalendar } from '../calendar/index.js';
	import { Icon } from '../icon/index.js';
	import styles from './date-picker.module.css';
	import PickerPanel from './PickerPanel.svelte';
	import type { DateRangePickerProps } from './types.js';

	const uid = $props.id();
	let {
		value = $bindable(emptyRange),
		placeholder,
		names,
		acrossDisabled,
		afterPick = 'close',
		locale,
		today,
		min,
		max,
		unavailable,
		month,
		months = 2,
		weekStartsOn,
		weeks,
		caption,
		// Two months next to each other would show the same days twice.
		outsideDays = false,
		weekNumbers,
		cellSize,
		day,
		variant = 'outline',
		class: className,
		...rest
	}: DateRangePickerProps = $props();

	const picker = createDateRangePicker(() => ({
		value,
		onvaluechange: (next) => (value = next),
		afterPick
	}));
	const control = buttonControl({ role: 'button', labelClick: 'focus' }, () => rest);
	const id = $derived(control.props.id ?? uid);
	const text = $derived(dateText(locale));
	const shown = $derived.by(() => {
		const { range } = picker;
		if (range.name === 'empty') return placeholder;
		if (range.name === 'started') return `${text.format(range.start)} – …`;
		return text.formatRange(range.start, range.end);
	});
</script>

<Button
	{...rest}
	{...control.props}
	{id}
	{variant}
	class={[styles.trigger, className]}
	aria-haspopup="dialog"
	data-empty={picker.range.name === 'empty' ? '' : undefined}
	{@attach picker.popover.trigger}
	{@attach picker.resetWithForm}
>
	<Icon name="calendar" data-icon="inline-start" />
	<span class={styles.text}>{shown}</span>
</Button>
{#if names}
	{#each ['start', 'end'] as const as end (end)}
		<input
			type="hidden"
			name={names[end]}
			form={rest.form}
			disabled={control.props.disabled}
			value={value.name === 'complete' ? value[end] : ''}
		/>
	{/each}
{/if}

<PickerPanel
	of={picker.popover}
	focusDay={picker.focusDay}
	labelledby={control.props['aria-labelledby'] ?? id}
>
	<RangeCalendar
		class={styles.calendar}
		bind:value={() => picker.range, picker.pick}
		month={value.name === 'empty' ? month : undefined}
		disabled={unavailable}
		{...{ acrossDisabled, locale, today, min, max, months, weekStartsOn, weeks }}
		{...{ caption, outsideDays, weekNumbers, cellSize, day }}
	/>
</PickerPanel>
