// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { byDate, byNumber, byText, columnsFor, useDataTable, type DataTableRules } from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

type Payment = {
	id: string;
	email: string;
	status: 'pending' | 'paid';
	amount: number | undefined;
	due: Date | null;
	address: { city: string };
	code: string | number;
};
declare const rows: Payment[];
declare const rules: DataTableRules;

export function wrong() {
	const column = columnsFor<Payment>();
	const columns = {
		email: column({ header: 'Email', value: (row) => row.email, order: byText }),
		status: column({
			header: 'Status',
			value: (row) => row.status,
			order: (a, b) => {
				expectTrue<Equal<typeof a, 'pending' | 'paid'>>();
				return a.length - b.length;
			}
		}),
		amount: column({ header: 'Amount', value: (row) => row.amount, order: byNumber }),
		due: column({ header: 'Due', value: (row) => row.due, order: byDate }),
		city: column({
			header: 'City',
			value: (row) => row.address,
			order: (a, b) => a.city.localeCompare(b.city)
		}),
		actions: column({ header: 'Actions', value: (row) => row, order: 'none' })
	};

	// @ts-expect-error an object is not text
	column({ header: 'City', value: (row) => row.address, order: byText });
	// @ts-expect-error some codes are numbers
	column({ header: 'Code', value: (row) => row.code, order: byText });
	// @ts-expect-error a number is not text
	column({ header: 'Amount', value: (row) => row.amount, order: byText });
	// @ts-expect-error the order must be stated
	column({ header: 'Email', value: (row) => row.email });
	// @ts-expect-error not in the row
	column({ header: 'Name', value: (row) => row.name, order: 'none' });
	// @ts-expect-error a row needs an id
	columnsFor<{ email: string }>();

	const table = useDataTable(columns, () => ({ rows, pageSize: 10, ...rules }));
	expectTrue<Equal<(typeof table.pageRows)[number], Payment>>();
	expectTrue<Equal<typeof table.selected, ReadonlySet<string>>>();

	table.sort = { column: 'due', direction: 'asc' };
	// @ts-expect-error not a column
	table.sort = { column: 'emial', direction: 'asc' };
	// @ts-expect-error cannot be sorted
	table.sort = { column: 'actions', direction: 'asc' };
	// @ts-expect-error cannot be sorted
	table.pressHeader('actions');

	table.setFilter('email', 'ada');
	table.setFilter('status', (status) => status === 'paid');
	table.setFilter('amount', (amount) => (amount ?? 0) > 100);
	// @ts-expect-error not a column
	table.setFilter('emial', 'ada');
	// @ts-expect-error only text can be searched for text
	table.setFilter('amount', '100');
	// @ts-expect-error not a status
	table.setFilter('status', (status) => status === 'late');

	// @ts-expect-error not a column
	table.setVisible('emial', false);
	// @ts-expect-error the ids are strings
	table.setSelected(1, true);

	// @ts-expect-error every rule must be stated
	useDataTable(columns, () => ({ rows, pageSize: 10 }));
	// @ts-expect-error a cycle has both directions
	({ ...rules, sortCycle: ['asc', 'none'] }) satisfies DataTableRules;
	// @ts-expect-error JavaScript would move this column to the front
	useDataTable({ ...columns, 1: columns.email }, () => ({ rows, pageSize: 10, ...rules }));
	// @ts-expect-error the rows are of another type
	useDataTable(columns, () => ({ rows: [{ id: 'a' }], pageSize: 10, ...rules }));
}
