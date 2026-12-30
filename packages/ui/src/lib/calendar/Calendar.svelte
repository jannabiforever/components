<script lang="ts">
	import { pickSingle } from '@jannabiforever/headless-ui/calendar';
	import CalendarFrame from './CalendarFrame.svelte';
	import type { CalendarProps } from './types.js';

	let {
		value = $bindable(),
		month = $bindable(),
		repick = 'keep',
		...rest
	}: CalendarProps = $props();
</script>

<CalendarFrame
	{...rest}
	bind:month
	selected={value}
	mark={(date) => (date === value ? 'selected' : 'none')}
	onpick={(date) => (value = pickSingle(value, date, repick))}
/>
