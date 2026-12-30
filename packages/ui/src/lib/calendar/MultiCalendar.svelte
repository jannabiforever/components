<script lang="ts">
	import { pickMultiple } from '@jannabiforever/headless-ui/calendar';
	import CalendarFrame from './CalendarFrame.svelte';
	import type { MultiCalendarProps } from './types.js';

	let { value = $bindable([]), month = $bindable(), ...rest }: MultiCalendarProps = $props();
</script>

<CalendarFrame
	{...rest}
	bind:month
	multiselectable
	selected={value[0]}
	mark={(date) => (value.includes(date) ? 'selected' : 'none')}
	onpick={(date) => (value = pickMultiple(value, date))}
/>
