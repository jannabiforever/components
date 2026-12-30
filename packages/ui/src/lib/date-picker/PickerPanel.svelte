<!-- The popover shared by DatePicker, DateRangePicker and DateInput. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { PopoverContent, type PopoverHandle } from '../popover/index.js';
	import styles from './date-picker.module.css';

	let {
		of,
		focusDay,
		labelledby,
		children
	}: {
		of: PopoverHandle;
		focusDay: Attachment<HTMLElement>;
		labelledby: string;
		children: Snippet;
	} = $props();
</script>

<PopoverContent {of} align="start" aria-labelledby={labelledby} class={styles.panel}>
	<div {@attach focusDay}>{@render children()}</div>
</PopoverContent>
