<script lang="ts">
	import { createDateInput, dateText, problemOf } from '@jannabiforever/headless-ui/date-picker';
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { untrack } from 'svelte';
	import { IconButton } from '../button/index.js';
	import { Calendar } from '../calendar/index.js';
	import { Icon } from '../icon/index.js';
	import styles from './date-picker.module.css';
	import PickerPanel from './PickerPanel.svelte';
	import type { DateInputProps } from './types.js';

	const uid = $props.id();
	let {
		value = $bindable(),
		calendarLabel,
		messages,
		onproblemchange,
		parse,
		name,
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
		class: className,
		autocomplete = 'off',
		oninput,
		onblur,
		onkeydown,
		...rest
	}: DateInputProps = $props();

	const text = $derived(dateText(locale));
	const picker = createDateInput(() => ({
		value,
		onvaluechange: (next) => (value = next),
		afterPick,
		min,
		max,
		unavailable,
		format: text.format,
		parse: (input) => text.parse(input) ?? parse?.(input),
		message: (entry) => {
			const problem = problemOf(entry);
			return problem && messages[problem];
		}
	}));
	const control = inputControl(() => ({
		...rest,
		'aria-invalid': picker.problem ? true : rest['aria-invalid']
	}));
	// What the browser puts back when the form is reset.
	const first = untrack(() => picker.text);

	$effect(() => {
		const { problem } = picker;
		untrack(() => onproblemchange?.(problem));
	});
</script>

<div class={['field', className]} {@attach picker.popover.anchor}>
	<input
		{...rest}
		{...control.props}
		type="text"
		{autocomplete}
		defaultValue={first}
		value={picker.text}
		oninput={(event) => {
			oninput?.(event);
			picker.input(event.currentTarget.value);
		}}
		onblur={(event) => {
			onblur?.(event);
			picker.leave();
		}}
		onkeydown={(event) => {
			onkeydown?.(event);
			if (event.key !== 'ArrowDown' || event.defaultPrevented || event.isComposing) return;
			if (rest.readonly) return;
			event.preventDefault();
			picker.popover.open();
		}}
		{@attach picker.field}
	/>
	<IconButton
		id={uid}
		label={calendarLabel}
		variant="ghost"
		size="xs"
		disabled={control.props.disabled || !!rest.readonly}
		aria-haspopup="dialog"
		{@attach picker.popover.trigger}
	>
		<Icon name="calendar" />
	</IconButton>
</div>
{#if name}
	<input
		type="hidden"
		{name}
		form={rest.form}
		disabled={control.props.disabled}
		value={value ?? ''}
	/>
{/if}

<PickerPanel of={picker.popover} focusDay={picker.focusDay} labelledby={uid}>
	<Calendar
		class={styles.calendar}
		bind:value={() => value, picker.pick}
		month={value === undefined ? month : undefined}
		disabled={unavailable}
		{...{ locale, today, min, max, months, weekStartsOn, weeks }}
		{...{ caption, outsideDays, weekNumbers, cellSize, day }}
	/>
</PickerPanel>

<style>
	.field {
		display: inline-flex;
		align-items: center;
		box-sizing: border-box;
		width: 100%;
		height: var(--ui-control-md);
		padding-inline-end: calc(var(--ui-space) * 1.5);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	.field:has(input:focus-visible) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.field:has(input[aria-invalid='true']) {
		border-color: var(--ui-destructive);
	}
	.field:has(input:disabled) {
		opacity: 0.5;
	}
	/* The whole field is faded already. */
	.field:has(input:disabled) :global(button) {
		opacity: 1;
	}
	input {
		flex: 1;
		min-width: 0;
		height: 100%;
		box-sizing: border-box;
		padding: 0 calc(var(--ui-space) * 3);
		border: 0;
		outline: none;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
	}
	input::placeholder {
		color: var(--ui-muted-foreground);
		opacity: 1;
	}
</style>
