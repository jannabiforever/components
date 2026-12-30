// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { chooseMany, chooseOne, List, listItemsOf, type ListItem } from './index.js';

type Fruit = 'apple' | 'banana';
type FruitItem = ListItem<Fruit> & { readonly emoji: string };
declare const items: readonly FruitItem[];

export function rightAndWrong() {
	const list = new List(() => ({
		id: 'fruit',
		items,
		edge: 'stop',
		focus: 'list',
		multiple: false,
		isChosen: (value) => value === 'apple'
	}));
	list.activate('apple');
	// @ts-expect-error not one of the values
	list.activate('carrot');
	list.active?.emoji satisfies string | undefined;
	// @ts-expect-error there may be no active option
	list.active.emoji;
	// @ts-expect-error not a move
	list.move('up');

	// @ts-expect-error what happens at the ends has to be chosen
	new List(() => ({ id: '', items, focus: 'list', multiple: false, isChosen: () => false }));
}

export function values(one: Fruit | undefined, many: readonly Fruit[]) {
	chooseOne(one, 'apple', 'keep') satisfies Fruit;
	// @ts-expect-error choosing again can clear it
	chooseOne(one, 'apple', 'clear') satisfies Fruit;
	chooseMany(many, 'apple') satisfies Fruit[];
	// @ts-expect-error not one of the values
	chooseMany(many, 'carrot');

	listItemsOf<FruitItem>([...items, { label: 'Fruit', items }]) satisfies FruitItem[];
}
