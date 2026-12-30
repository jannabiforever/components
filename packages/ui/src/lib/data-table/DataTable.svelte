<script lang="ts" generics="Row extends DataTableRow, Columns extends DataTableColumns<Row>">
	import type { Snippet } from 'svelte';
	import type {
		ColumnId,
		DataTableColumns,
		DataTableRow
	} from '@jannabiforever/headless-ui/data-table';
	import { Icon } from '../icon/index.js';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '../table/index.js';
	import type { DataTableProps } from './types.js';
	import styles from './controls.module.css';

	let {
		of,
		label,
		selectLabel,
		selectAllLabel,
		rowHeader,
		align,
		empty,
		cells,
		...rest
	}: DataTableProps<Row, Columns> = $props();

	const sorts = {
		asc: { aria: 'ascending', icon: 'chevron-up' },
		desc: { aria: 'descending', icon: 'chevron-down' },
		none: { aria: undefined, icon: 'chevrons-up-down' }
	} as const;

	// `cells` was checked against the columns where it was passed. Here the columns are not known.
	const cellOf = (column: string) =>
		(cells as Readonly<Record<string, Snippet<[Row]> | undefined>> | undefined)?.[column];

	const plain = (row: Row, column: ColumnId<Columns>) => of.columns[column]?.value(row) ?? '';

	const columnCount = $derived(of.visibleColumns.length + (selectLabel ? 1 : 0));
</script>

{#snippet content(row: Row, column: ColumnId<Columns>)}
	{#if cellOf(column)}{@render cellOf(column)?.(row)}{:else}{plain(row, column)}{/if}
{/snippet}

{#snippet header(column: ColumnId<Columns>)}{of.columns[column]?.header}{/snippet}

<div class="frame">
	<Table {...rest} aria-label={label}>
		<TableHeader>
			<TableRow>
				{#if selectLabel}
					<TableHead style="width: 0">
						<input
							type="checkbox"
							class={styles.checkbox}
							aria-label={selectAllLabel ??
								(of.options.selectAll === 'page'
									? 'Select all rows on this page'
									: 'Select all rows')}
							disabled={of.pageRows.length === 0}
							indeterminate={of.allSelected === 'some'}
							bind:checked={() => of.allSelected === 'all', (on) => of.setAllSelected(on)}
						/>
					</TableHead>
				{/if}
				{#each of.visibleColumns as column (column)}
					<TableHead align={align?.[column]} aria-sort={sorts[of.directionOf(column)].aria}>
						{#if of.isSortable(column)}
							<button
								type="button"
								class="sort"
								data-direction={of.directionOf(column)}
								onclick={() => of.pressHeader(column)}
							>
								{@render header(column)}
								<Icon name={sorts[of.directionOf(column)].icon} />
							</button>
						{:else}
							{@render header(column)}
						{/if}
					</TableHead>
				{/each}
			</TableRow>
		</TableHeader>
		<TableBody>
			{#each of.pageRows as row (row.id)}
				<TableRow data-state={of.selected.has(row.id) ? 'selected' : undefined}>
					{#if selectLabel}
						<TableCell>
							<input
								type="checkbox"
								class={styles.checkbox}
								aria-label={selectLabel(row)}
								bind:checked={() => of.selected.has(row.id), (on) => of.setSelected(row.id, on)}
							/>
						</TableCell>
					{/if}
					{#each of.visibleColumns as column (column)}
						{#if column === rowHeader}
							<TableHead scope="row" align={align?.[column]}>{@render content(row, column)}</TableHead>
						{:else}
							<TableCell align={align?.[column]}>{@render content(row, column)}</TableCell>
						{/if}
					{/each}
				</TableRow>
			{:else}
				<TableRow>
					<TableCell colspan={columnCount} align="center" style="height: calc(var(--ui-space) * 24)">
						{#if empty}{@render empty()}{:else}No results{/if}
					</TableCell>
				</TableRow>
			{/each}
		</TableBody>
	</Table>
</div>

<style>
	.frame {
		overflow: hidden;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
	}
	/* The frame would cut off the focus ring of a table that scrolls. */
	.frame > :global([role='region']:focus-visible) {
		outline-offset: -2px;
	}
	.sort {
		display: inline-flex;
		align-items: center;
		gap: var(--ui-space);
		height: var(--ui-control-sm);
		/* The text lines up with the cells below, and the hover area reaches past it. */
		margin: 0 calc(var(--ui-space) * -2);
		padding: 0 calc(var(--ui-space) * 2);
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: transparent;
		color: inherit;
		font: inherit;
		transition: background-color var(--ui-duration) var(--ui-ease);
	}
	.sort:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: -2px;
	}
	.sort[data-direction='none'] > :global(svg) {
		opacity: 0.5;
	}
	@media (hover: hover) {
		.sort:hover {
			background: var(--ui-accent);
			color: var(--ui-accent-foreground);
		}
	}
</style>
