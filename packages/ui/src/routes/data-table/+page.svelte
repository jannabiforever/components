<script lang="ts">
	import {
		byDate,
		byNumber,
		byText,
		columnsFor,
		DataTable,
		DataTableColumnsMenu,
		DataTablePages,
		DataTableSearch,
		useDataTable
	} from '#lib/data-table/index.js';

	const steps = ['pending', 'processing', 'success', 'failed'] as const;
	type Payment = {
		id: string;
		email: string;
		status: (typeof steps)[number];
		amount: number | undefined;
		due: Date;
	};

	const names = ['ken', 'abe', 'monserrat', 'silas', 'carmella', 'ada', 'grace'];
	const payments: Payment[] = Array.from({ length: 12 }, (_, index) => ({
		id: `p${index + 1}`,
		email: `${names[index % names.length]}${index + 1}@example.com`,
		status: steps[(index * 3) % 4]!,
		amount: index === 4 ? undefined : ((index * 379) % 1000) + 0.5,
		due: new Date(Date.UTC(2026, (index * 5) % 12, 1 + index))
	}));

	const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' });
	const day = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

	const column = columnsFor<Payment>();
	const columns = {
		email: column({ header: 'Email', value: (row) => row.email, order: byText }),
		status: column({
			header: 'Status',
			value: (row) => row.status,
			order: (a, b) => steps.indexOf(a) - steps.indexOf(b)
		}),
		due: column({ header: 'Due', value: (row) => row.due, order: byDate }),
		amount: column({ header: 'Amount', value: (row) => row.amount, order: byNumber }),
		actions: column({ header: 'Actions', value: (row) => row, order: 'none' })
	};

	let rows = $state.raw(payments);
	const table = useDataTable(columns, () => ({ rows, pageSize: 5 }));

	let failedOnly = $state(false);

	function remove(gone: ReadonlySet<string>) {
		rows = rows.filter((row) => !gone.has(row.id));
	}

	// Every rule the other way round.
	const strict = useDataTable({ email: columns.email, amount: columns.amount }, () => ({
		rows: payments,
		pageSize: 5,
		sortCycle: ['desc', 'asc'],
		emptyValues: 'first',
		selectAll: 'filtered',
		hiddenSelection: 'drop',
		afterFilter: 'same-page',
		afterSort: 'same-page'
	}));

	type City = { id: number; name: string; people: number };
	const city = columnsFor<City>();
	const cities = useDataTable(
		{
			name: city({ header: 'المدينة', value: (row) => row.name, order: byText }),
			people: city({ header: 'السكان', value: (row) => row.people, order: byNumber })
		},
		() => ({
			rows: [
				{ id: 1, name: 'القاهرة', people: 10 },
				{ id: 2, name: 'الرباط', people: 2 }
			],
			pageSize: 5
		})
	);
</script>

{#snippet amount(row: Payment)}{row.amount === undefined ? '' : money.format(row.amount)}{/snippet}
{#snippet due(row: Payment)}{day.format(row.due)}{/snippet}
{#snippet actions(row: Payment)}
	<button type="button" onclick={() => remove(new Set([row.id]))} aria-label="Delete {row.email}">
		Delete
	</button>
{/snippet}

<h1>Data Table</h1>

<section aria-labelledby="payments">
	<h2 id="payments">Payments</h2>
	<div class="toolbar">
		<DataTableSearch of={table} column="email" label="Filter emails" />
		<label>
			<input
				type="checkbox"
				bind:checked={
					() => failedOnly,
					(on) => {
						failedOnly = on;
						table.setFilter('status', on ? (status) => status === 'failed' : undefined);
					}
				}
			/>
			Failed only
		</label>
		{#if table.selectedRows.length}
			<button type="button" onclick={() => remove(table.selected)}>Delete selected</button>
		{/if}
		<DataTableColumnsMenu of={table} class="end" />
	</div>
	<DataTable
		of={table}
		label="Payments"
		rowHeader="email"
		selectLabel={(row) => `Select ${row.email}`}
		align={{ amount: 'end', actions: 'end' }}
		cells={{ amount, due, actions }}
	/>
	<DataTablePages of={table} />
</section>

<section aria-labelledby="strict">
	<h2 id="strict">Every rule the other way round</h2>
	<div class="toolbar">
		<DataTableSearch of={strict} column="email" label="Filter emails" />
	</div>
	<DataTable
		of={strict}
		label="Other rules"
		selectLabel={(row) => `Select ${row.email}`}
		align={{ amount: 'end' }}
	/>
	<DataTablePages of={strict} />
</section>

<section dir="rtl" lang="ar" aria-labelledby="rtl">
	<h2 id="rtl">من اليمين إلى اليسار</h2>
	<div class="toolbar">
		<DataTableSearch of={cities} column="name" label="ابحث عن مدينة" />
		<DataTableColumnsMenu of={cities} label="الأعمدة" class="end" />
	</div>
	<DataTable of={cities} label="المدن" align={{ people: 'end' }} />
	<DataTablePages
		of={cities}
		statusText={({ results }) => `النتائج: ${results}`}
		previousLabel="السابق"
		nextLabel="التالي"
	/>
</section>

<style>
	section {
		display: grid;
		gap: calc(var(--ui-space) * 4);
		max-width: 48rem;
		margin-block-end: calc(var(--ui-space) * 12);
	}
	h2 {
		margin: 0;
		font-size: var(--ui-text-md);
	}
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--ui-space) * 3);
		font-size: var(--ui-text-sm);
	}
	.toolbar > :global(.end) {
		margin-inline-start: auto;
	}
</style>
