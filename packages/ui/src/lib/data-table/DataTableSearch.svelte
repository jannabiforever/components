<script lang="ts" generics="Row extends DataTableRow, Columns extends DataTableColumns<Row>">
	import type { DataTableColumns, DataTableRow } from '@jannabiforever/headless-ui/data-table';
	import type { DataTableSearchProps } from './types.js';
	import styles from './controls.module.css';

	let {
		of,
		column,
		label,
		placeholder = label,
		class: className,
		...rest
	}: DataTableSearchProps<Row, Columns> = $props();

	// Empty while the app filters this column with a function of its own.
	const text = $derived.by(() => {
		const filter: unknown = of.filters[column];
		return typeof filter === 'string' ? filter : '';
	});
</script>

<!-- `never`: only a text column fits `column`, and those take a string. TypeScript cannot follow. -->
<input
	{...rest}
	type="search"
	class={[styles.input, className]}
	{placeholder}
	aria-label={label}
	bind:value={() => text, (next) => of.setFilter(column, next as never)}
/>
