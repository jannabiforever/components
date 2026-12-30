<script lang="ts">
	import { emptyRange, markRange, pickRange } from '@jannabiforever/headless-ui/calendar';
	import CalendarFrame from './CalendarFrame.svelte';
	import type { RangeCalendarProps } from './types.js';

	let {
		value = $bindable(emptyRange),
		month = $bindable(),
		acrossDisabled = 'restart',
		disabled,
		...rest
	}: RangeCalendarProps = $props();
</script>

<CalendarFrame
	{...rest}
	bind:month
	{disabled}
	multiselectable
	selected={value.name === 'empty' ? undefined : value.start}
	mark={(date) => markRange(value, date)}
	onpick={(date) => (value = pickRange(value, date, { disabled, acrossDisabled }))}
/>
