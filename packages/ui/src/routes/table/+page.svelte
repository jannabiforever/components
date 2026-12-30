<script lang="ts">
	import {
		Table,
		TableBody,
		TableCaption,
		TableCell,
		TableFooter,
		TableHead,
		TableHeader,
		TableRow
	} from '#lib/table/index.js';
	import { VisuallyHidden } from '#lib/visually-hidden/index.js';

	const invoices = [
		{ id: 'INV001', status: 'Paid', method: 'Credit card', amount: '$250.00' },
		{ id: 'INV002', status: 'Pending', method: 'PayPal', amount: '$150.00' },
		{ id: 'INV003', status: 'Unpaid', method: 'Bank transfer', amount: '$350.00' }
	];
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

	let selected = $state('INV002');
	let descending = $state(false);
	const sorted = $derived(descending ? invoices.toReversed() : invoices);
</script>

<h1>Table</h1>

<section>
	<h2>Caption and footer</h2>
	<Table data-testid="invoices">
		<TableCaption>Recent invoices</TableCaption>
		<TableHeader>
			<TableRow>
				<TableHead>Invoice</TableHead>
				<TableHead>Status</TableHead>
				<TableHead>Method</TableHead>
				<TableHead align="end">Amount</TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			{#each invoices as invoice (invoice.id)}
				<TableRow>
					<TableHead scope="row">{invoice.id}</TableHead>
					<TableCell>{invoice.status}</TableCell>
					<TableCell>{invoice.method}</TableCell>
					<TableCell align="end">{invoice.amount}</TableCell>
				</TableRow>
			{/each}
		</TableBody>
		<TableFooter>
			<TableRow>
				<TableHead scope="row" colspan={3}>Total</TableHead>
				<TableCell align="end">$750.00</TableCell>
			</TableRow>
		</TableFooter>
	</Table>
</section>

<section>
	<h2>Sorted, with a selected row</h2>
	<Table aria-label="Choose an invoice">
		<TableHeader>
			<TableRow>
				<TableHead><VisuallyHidden>Choose</VisuallyHidden></TableHead>
				<TableHead aria-sort={descending ? 'descending' : 'ascending'}>
					<button type="button" onclick={() => (descending = !descending)}>
						Invoice <span aria-hidden="true">{descending ? '↓' : '↑'}</span>
					</button>
				</TableHead>
				<TableHead>Status</TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			{#each sorted as { id, status } (id)}
				<TableRow data-state={selected === id ? 'selected' : undefined}>
					<TableCell>
						<input type="radio" name="invoice" value={id} aria-label={id} bind:group={selected} />
					</TableCell>
					<TableCell>{id}</TableCell>
					<TableCell>{status}</TableCell>
				</TableRow>
			{/each}
		</TableBody>
	</Table>
</section>

{#snippet usage(caption: string, people: string[])}
	<Table>
		<TableCaption>{caption}</TableCaption>
		<TableHeader>
			<TableRow>
				<TableHead><VisuallyHidden>Name</VisuallyHidden></TableHead>
				{#each months as month (month)}<TableHead align="end">{month}</TableHead>{/each}
				<TableHead><VisuallyHidden>Notes</VisuallyHidden></TableHead>
			</TableRow>
		</TableHeader>
		<TableBody>
			{#each people as person, row (person)}
				<TableRow>
					<TableHead scope="row">{person}</TableHead>
					{#each months as month, column (month)}
						<TableCell align="end">{(row + 2) * (column + 11)}</TableCell>
					{/each}
					<TableCell />
				</TableRow>
			{/each}
		</TableBody>
	</Table>
{/snippet}

<section class="narrow">
	<h2>Wider than its place</h2>
	{@render usage('Hours by month', ['Ada Lovelace', 'Grace Hopper'])}
</section>

<section class="narrow" dir="rtl" lang="ar">
	<h2>من اليمين إلى اليسار</h2>
	{@render usage('الساعات حسب الشهر', ['ليلى', 'عمر'])}
</section>

<style>
	section {
		max-width: 44rem;
		margin-block-end: calc(var(--ui-space) * 10);
	}
	.narrow {
		max-width: 22rem;
	}
	h2 {
		font-size: var(--ui-text-md);
	}
	button {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
