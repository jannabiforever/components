// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { ListGroup, SelectItem } from '@jannabiforever/headless-ui/select';
import type { MultiSelect, Select } from './index.js';

type Fruit = 'apple' | 'banana';
type FruitItem = SelectItem<Fruit> & { readonly emoji: string };
type One = ComponentProps<typeof Select<FruitItem>>;
type Many = ComponentProps<typeof MultiSelect<FruitItem>>;
declare const options: readonly FruitItem[];

export const right: ComponentProps<typeof Select<ListGroup<FruitItem>>> = {
	options: [{ label: 'Fruit', items: options }],
	value: 'apple',
	onvaluechange: (value) => value satisfies Fruit
};
export const rightMany: Many = {
	options,
	value: ['apple'],
	onvaluechange: (value) => value satisfies Fruit[]
};

// @ts-expect-error not one of the options
export const wrongValue: One = { options, value: 'carrot' };
// @ts-expect-error one value, not a list
export const listForOne: One = { options, value: ['apple'] };
// @ts-expect-error a list, not one value
export const oneForMany: Many = { options, value: 'apple' };
// @ts-expect-error an option without the field that this list needs
export const missingField: One = { options: [{ value: 'apple', label: 'Apple' }] };
// @ts-expect-error a form could not send this
export type ObjectValue = ComponentProps<typeof Select<SelectItem<{ id: 1 }>>>;
