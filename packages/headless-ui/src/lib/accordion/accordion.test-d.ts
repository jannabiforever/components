// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import {
	accordionItem,
	useMultipleAccordion,
	useSingleAccordion,
	useSingleRequiredAccordion
} from './accordion.svelte.js';
import { accordionRules, type AccordionRules } from './rules.js';

type Faq = 'shipping' | 'returns';

export function wrong() {
	const one = useSingleAccordion<Faq>({ headingLevel: 3 });
	const always = useSingleRequiredAccordion<Faq>({ headingLevel: 3, value: 'shipping' });
	const many = useMultipleAccordion<Faq>({ headingLevel: 3, value: [] });

	one.value = undefined;
	// @ts-expect-error something must stay open
	always.value = undefined;
	// @ts-expect-error not an item
	one.value = 'payment';
	// @ts-expect-error a list, not one item
	many.value = 'shipping';
	// @ts-expect-error the list is replaced, not changed in place
	many.value.push('shipping');

	// @ts-expect-error it must say which item starts open
	useSingleRequiredAccordion<Faq>({ headingLevel: 3 });
	// @ts-expect-error the heading level is the app's choice
	useSingleAccordion<Faq>({});
	// @ts-expect-error there is no h7
	useSingleAccordion<Faq>({ headingLevel: 7 });

	accordionItem('a', () => ({ of: one, value: 'returns' }));
	accordionItem('a', () => ({ of: always, value: 'returns' }));
	accordionItem('a', () => ({ of: many, value: 'returns' }));
	// @ts-expect-error not an item
	accordionItem('a', () => ({ of: one, value: 'payment' }));
	// @ts-expect-error not an item
	accordionItem('a', () => ({ of: always, value: 'payment' }));
	// @ts-expect-error not an item
	accordionItem('a', () => ({ of: many, value: 'payment' }));

	useSingleRequiredAccordion<Faq>({
		headingLevel: 3,
		value: 'shipping',
		onvaluechange: (value, cause) => {
			value satisfies Faq;
			cause satisfies 'user:press' | 'browser:reveal';
		}
	});
}

export const wrongRules: AccordionRules = {
	...accordionRules,
	singleRequired: {
		// @ts-expect-error a signal cannot leave nothing open
		closed: { ...accordionRules.singleRequired.closed, 'user:press': () => undefined },
		// @ts-expect-error the only open item cannot be closed by pressing it
		open: { ...accordionRules.singleRequired.open, 'user:press': (_, item) => item }
	}
};
