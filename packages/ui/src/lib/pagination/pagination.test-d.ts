// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { LinkPaginationProps, PaginationProps } from './index.js';

const shared = { label: 'Orders', page: 1, pageCount: 10 };
const href = (page: number) => `?page=${page}`;
const onpagechange = (page: number) => void page.toFixed();

({ ...shared, onpagechange, previousLabel: '이전', id: 'pages' }) satisfies PaginationProps;
({ ...shared, href, nextLabel: '다음', class: 'mine' }) satisfies LinkPaginationProps;
// The page is a number without saying so.
({ ...shared, onpagechange: (page) => page.toFixed() }) satisfies PaginationProps;
({ ...shared, href: (page) => page.toFixed() }) satisfies LinkPaginationProps;

// @ts-expect-error buttons that do nothing
({ ...shared }) satisfies PaginationProps;
// @ts-expect-error links that go nowhere
({ ...shared }) satisfies LinkPaginationProps;
// @ts-expect-error buttons or links, not both
({ ...shared, onpagechange, href }) satisfies PaginationProps;
// @ts-expect-error links or buttons, not both
({ ...shared, href, onpagechange }) satisfies LinkPaginationProps;
// @ts-expect-error a page can hold several navigations, so each needs a name
({ page: 1, pageCount: 10, onpagechange }) satisfies PaginationProps;
// @ts-expect-error `label` sets this
({ ...shared, onpagechange, 'aria-label': 'Orders' }) satisfies PaginationProps;
// @ts-expect-error one address for every page
({ ...shared, href: '/orders' }) satisfies LinkPaginationProps;
