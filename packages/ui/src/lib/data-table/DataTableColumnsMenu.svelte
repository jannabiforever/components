<script lang="ts" generics="Row extends DataTableRow, Columns extends DataTableColumns<Row>">
	import type { DataTableColumns, DataTableRow } from '@jannabiforever/headless-ui/data-table';
	import { Icon } from '../icon/index.js';
	import type { DataTableColumnsMenuProps } from './types.js';
	import styles from './controls.module.css';

	const uid = $props.id();
	let {
		of,
		label = 'Columns',
		class: className,
		...rest
	}: DataTableColumnsMenuProps<Row, Columns> = $props();
</script>

<!-- The browser opens and closes the popover, returns focus, and tells screen readers about it. -->
<button {...rest} type="button" class={[styles.button, className]} popovertarget={uid}>
	{label}
	<Icon name="chevron-down" />
</button>
<div id={uid} popover role="group" aria-label={label} class="popover">
	{#each of.columnIds as column (column)}
		<label>
			<input
				type="checkbox"
				class={styles.checkbox}
				disabled={of.isVisible(column) && of.visibleColumns.length === 1}
				bind:checked={() => of.isVisible(column), (on) => of.setVisible(column, on)}
			/>
			{of.columns[column]?.header}
		</label>
	{/each}
</div>

<style>
	.popover {
		box-sizing: border-box;
		min-width: calc(var(--ui-space) * 40);
		padding: var(--ui-space);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		background: var(--ui-popover);
		box-shadow: var(--ui-shadow-md);
		color: var(--ui-popover-foreground);
		font-size: var(--ui-text-sm);
	}
	/* The button is the anchor. Without support for this, the popover opens in the middle. */
	@supports (inset-inline-end: anchor(self-end)) {
		.popover {
			/* Not `position-area`, which Firefox puts off screen in right-to-left text. */
			inset: anchor(self-end) auto auto;
			inset-inline: auto anchor(self-end);
			margin: var(--ui-space) 0;
			position-anchor: auto;
			position-try-fallbacks: flip-block;
		}
	}
	label {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		border-radius: var(--ui-radius-sm);
	}
	label:has(:disabled) {
		opacity: 0.5;
	}
	@media (hover: hover) {
		label:hover:not(:has(:disabled)) {
			background: var(--ui-accent);
			color: var(--ui-accent-foreground);
		}
	}
</style>
