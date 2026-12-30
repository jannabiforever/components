import type { TableCellProps, TableHeadProps, TableRowProps } from './index.js';

declare const children: TableHeadProps['children'];

({ children, 'aria-sort': 'ascending', colspan: 2 }) satisfies TableHeadProps;
({ children, scope: 'row' }) satisfies TableHeadProps;
({ children, 'data-state': 'selected', 'aria-selected': true }) satisfies TableRowProps;
({}) satisfies TableCellProps;
// @ts-expect-error a header needs text
({}) satisfies TableHeadProps;
// @ts-expect-error not a scope
({ children, scope: 'column' }) satisfies TableHeadProps;
// @ts-expect-error left does not follow the text direction
({ children, align: 'left' }) satisfies TableHeadProps;
// @ts-expect-error left does not follow the text direction
({ align: 'left' }) satisfies TableCellProps;
