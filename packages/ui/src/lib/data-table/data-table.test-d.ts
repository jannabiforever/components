// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import DataTable from './DataTable.svelte';
import DataTableSearch from './DataTableSearch.svelte';
import { byText, columnsFor, useDataTable } from './index.js';

type Payment = { id: string; email: string; due: Date };
declare const internals: Parameters<typeof DataTable>[0];
declare const rows: Payment[];
declare const due: Snippet<[Payment]>;
declare const other: Snippet<[{ city: string }]>;

export function wrong() {
	const column = columnsFor<Payment>();
	const email = column({ header: 'Email', value: (row) => row.email, order: byText });
	const plain = useDataTable({ email }, () => ({ rows, pageSize: 10 }));
	const dated = useDataTable(
		{ email, due: column({ header: 'Due', value: (row) => row.due, order: 'none' }) },
		() => ({ rows, pageSize: 10, selectAll: 'filtered' })
	);

	DataTable(internals, { of: plain, label: 'Payments' });
	DataTable(internals, { of: dated, label: 'Payments', cells: { due }, rowHeader: 'email' });
	// @ts-expect-error a table needs a name
	DataTable(internals, { of: plain });
	// @ts-expect-error a date cannot be shown as it is
	DataTable(internals, { of: dated, label: 'Payments' });
	// @ts-expect-error a date cannot be shown as it is
	DataTable(internals, { of: dated, label: 'Payments', cells: {} });
	// @ts-expect-error not a column
	DataTable(internals, { of: dated, label: 'Payments', cells: { due, city: due } });
	// @ts-expect-error a cell for another row
	DataTable(internals, { of: dated, label: 'Payments', cells: { due: other } });
	// @ts-expect-error not a column
	DataTable(internals, { of: plain, label: 'Payments', align: { amount: 'end' } });
	// @ts-expect-error not a column
	DataTable(internals, { of: plain, label: 'Payments', rowHeader: 'due' });

	DataTableSearch(internals, { of: dated, column: 'email', label: 'Filter emails' });
	// @ts-expect-error not text
	DataTableSearch(internals, { of: dated, column: 'due', label: 'Filter dates' });

	// @ts-expect-error not a choice
	useDataTable({ email }, () => ({ rows, pageSize: 10, selectAll: 'everything' }));
}
