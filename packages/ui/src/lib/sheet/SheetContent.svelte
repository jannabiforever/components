<script lang="ts" generics="Data, Result">
	import { Close } from '@jannabiforever/headless-ui/dialog';
	import * as Headless from '@jannabiforever/headless-ui/sheet';
	import dialogStyles from '../dialog/dialog.module.css';
	import { Icon } from '../icon/index.js';
	import styles from './sheet.module.css';
	import type { SheetContentProps } from './types.js';

	let {
		of,
		side = 'right',
		outsideClick = 'close',
		closeLabel,
		children: body,
		class: className,
		...rest
	}: SheetContentProps<Data, Result> = $props();
</script>

<Headless.Content {...rest} {of} {side} {outsideClick} class={[styles.sheet, className]}>
	{#snippet children(data, close)}
		{@render body(data, close)}
		<!-- Last, so that it does not take the first focus from the content. -->
		{#if closeLabel !== undefined}
			<Close class={[dialogStyles.corner, styles.corner]} aria-label={closeLabel}>
				<Icon name="x" />
			</Close>
		{/if}
	{/snippet}
</Headless.Content>
