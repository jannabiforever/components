// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { createRawSnippet } from 'svelte';
import { AccordionItem, useMultipleAccordion, useSingleAccordion } from './index.js';

type Faq = 'shipping' | 'returns';
const children = createRawSnippet(() => ({ render: () => '<p></p>' }));

export function wrong(internals: Parameters<typeof AccordionItem>[0]) {
	const one = useSingleAccordion<Faq>({ headingLevel: 3 });
	const many = useMultipleAccordion<Faq>({ headingLevel: 3 });

	AccordionItem(internals, { of: one, value: 'shipping', title: 'Shipping', children });
	AccordionItem(internals, { of: many, value: 'shipping', title: 'Shipping', children });
	// @ts-expect-error not an item
	AccordionItem(internals, { of: one, value: 'payment', title: 'Payment', children });
	// @ts-expect-error not an item
	AccordionItem(internals, { of: many, value: 'payment', title: 'Payment', children });
	// @ts-expect-error a trigger without a title has no name
	AccordionItem(internals, { of: one, value: 'shipping', children });
}
