import { createRawSnippet } from 'svelte';
import type { BreadcrumbLinkProps, BreadcrumbPageProps, BreadcrumbSeparatorProps } from './index.js';

const children = createRawSnippet(() => ({ render: () => '<b>Docs</b>' }));

({ href: '/docs', children }) satisfies BreadcrumbLinkProps;
// @ts-expect-error a link needs somewhere to go
({ children }) satisfies BreadcrumbLinkProps;
// @ts-expect-error null would drop the attribute, and with it the link
({ href: null, children }) satisfies BreadcrumbLinkProps;
// @ts-expect-error the current page is BreadcrumbPage, not a link
({ href: '/docs', 'aria-current': 'page', children }) satisfies BreadcrumbLinkProps;

({ children }) satisfies BreadcrumbPageProps;
// @ts-expect-error the current page is not a link
({ href: '/docs', children }) satisfies BreadcrumbPageProps;
// @ts-expect-error always "page"
({ 'aria-current': 'step', children }) satisfies BreadcrumbPageProps;

({}) satisfies BreadcrumbSeparatorProps;
// @ts-expect-error a separator is never read out
({ 'aria-hidden': 'false' }) satisfies BreadcrumbSeparatorProps;
