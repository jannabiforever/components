<!-- The popover shared by DatePicker, DateRangePicker and DateInput. -->
<script lang="ts">
	import * as Popover from '@jannabiforever/headless-ui/popover';
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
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

<Popover.Content {of} align="start" gap={4} aria-labelledby={labelledby} class={styles.panel}>
	<div {@attach focusDay}>{@render children()}</div>
</Popover.Content>
