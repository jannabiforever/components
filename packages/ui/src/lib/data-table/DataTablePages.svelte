<script lang="ts" generics="Row extends DataTableRow, Columns extends DataTableColumns<Row>">
	import type { DataTableColumns, DataTableRow } from '@jannabiforever/headless-ui/data-table';
	import type { DataTablePagesProps } from './types.js';
	import styles from './controls.module.css';

	let {
		of,
		statusText = ({ results, page, pageCount }) =>
			`${results} ${results === 1 ? 'result' : 'results'}, page ${page} of ${pageCount}`,
		selectedText = (count) => `${count} selected`,
		previousLabel = 'Previous page',
		nextLabel = 'Next page',
		class: className,
		...rest
	}: DataTablePagesProps<Row, Columns> = $props();

	const status = $derived(
		statusText({ results: of.filteredRows.length, page: of.page, pageCount: of.pageCount })
	);
	const isFirst = $derived(of.page === 1);
	const isLast = $derived(of.page === of.pageCount);
</script>

<div {...rest} class={['pages', className]}>
	<div class="text">
		<span role="status">{status}</span>
		{#if of.selectedRows.length}<span>{selectedText(of.selectedRows.length)}</span>{/if}
	</div>
	<!-- Not `disabled`: the button would lose focus when it reaches the last page. -->
	<button
		type="button"
		class={styles.button}
		aria-disabled={isFirst}
		onclick={() => !isFirst && (of.page -= 1)}>{previousLabel}</button
	>
	<button
		type="button"
		class={styles.button}
		aria-disabled={isLast}
		onclick={() => !isLast && (of.page += 1)}>{nextLabel}</button
	>
</div>

<style>
	.pages {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		font-size: var(--ui-text-sm);
	}
	.text {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		gap: 0 calc(var(--ui-space) * 4);
		color: var(--ui-muted-foreground);
		white-space: nowrap;
	}
</style>
