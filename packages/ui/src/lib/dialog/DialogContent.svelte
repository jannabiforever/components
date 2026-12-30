<script lang="ts" generics="Data, Result">
	import * as Headless from '@jannabiforever/headless-ui/dialog';
	import { Icon } from '../icon/index.js';
	import styles from './dialog.module.css';
	import type { DialogContentProps } from './types.js';

	let {
		of,
		closeLabel,
		children: body,
		class: className,
		...rest
	}: DialogContentProps<Data, Result> = $props();
</script>

<Headless.Content {...rest} {of} class={[styles.dialog, className]}>
	{#snippet children(data, close)}
		{@render body(data, close)}
		<!-- Last, so that it does not take the first focus from the content. -->
		{#if closeLabel !== undefined}
			<Headless.Close class={styles.corner} aria-label={closeLabel}><Icon name="x" /></Headless.Close>
		{/if}
	{/snippet}
</Headless.Content>
