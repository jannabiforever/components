<!-- The popover shared by DatePicker, DateRangePicker and DateInput. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import * as Popover from '../popover/index.js';
	import styles from './date-picker.module.css';

	let {
		of,
		focusDay,
		labelledby,
		children
	}: {
		of: Popover.PopoverHandle;
		focusDay: Attachment<HTMLElement>;
		labelledby: string;
		children: Snippet;
	} = $props();
</script>

<Popover.Content {of} align="start" aria-labelledby={labelledby} class={styles.panel}>
	<div {@attach focusDay}>{@render children()}</div>
</Popover.Content>
