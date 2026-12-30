// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { createCombobox, createMultiCombobox, type ComboboxItem, type ComboboxState } from './index.js';

type Fruit = 'apple' | 'banana';
type FruitItem = ComboboxItem<Fruit> & { readonly emoji: string };
declare const options: readonly FruitItem[];
declare const change: (value: Fruit | undefined) => void;

const shared = { id: 'fruit', options, ends: 'stop', highlight: 'first' } as const;
const one = { ...shared, value: 'apple', onvaluechange: change, again: 'keep' } as const;

export function choices() {
	createCombobox<FruitItem>(() => ({ ...one, field: 'value', emptied: 'clear' }));
	createCombobox<FruitItem>(() => ({ ...one, field: 'search' }));
	// @ts-expect-error what deleting the shown value means has to be chosen
	createCombobox<FruitItem>(() => ({ ...one, field: 'value' }));
	// @ts-expect-error the value is not in the field, so emptying it says nothing about the value
	createCombobox<FruitItem>(() => ({ ...one, field: 'search', emptied: 'clear' }));
	// @ts-expect-error not one of the options
	createCombobox<FruitItem>(() => ({ ...one, field: 'search', value: 'carrot' }));

	const many = createMultiCombobox<FruitItem>(() => ({
		...shared,
		value: ['apple'],
		onvaluechange: (value) => value satisfies Fruit[],
		afterChoose: 'stay'
	}));
	many.list.active?.emoji satisfies string | undefined;
	// @ts-expect-error a list, not one value
	createMultiCombobox<FruitItem>(() => ({ ...shared, value: 'apple', onvaluechange() {}, afterChoose: 'stay' }));
}

export function states(state: ComboboxState) {
	// @ts-expect-error there is only a query while searching
	state.query;
	if (state.name === 'searching') state.query satisfies string;
}
