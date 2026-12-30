// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import Item from './Item.svelte';
import Root from './Root.svelte';
import {
	useMany,
	useOne,
	useOptional,
	type ToggleGroupOptions
} from './toggle-group.svelte.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

declare const internals: Parameters<typeof Item>[0];
declare const options: () => ToggleGroupOptions;

export function wrong() {
	const one = useOne<'left' | 'right'>('left', options);
	const optional = useOptional<'left' | 'right'>(undefined, options);
	const many = useMany<'bold' | 'italic'>(['bold'], options);

	expectTrue<Equal<typeof one.value, 'left' | 'right'>>();
	expectTrue<Equal<typeof optional.value, 'left' | 'right' | undefined>>();
	expectTrue<Equal<typeof many.value, readonly ('bold' | 'italic')[]>>();

	// @ts-expect-error one item is always on
	one.value = undefined;
	// @ts-expect-error one item is always on
	useOne<'left' | 'right'>(undefined, options);
	// @ts-expect-error only one item can be on
	optional.value = ['left'];
	// @ts-expect-error several items can be on
	many.value = 'bold';
	// @ts-expect-error not an item
	many.value = ['bold', 'itallic'];
	// @ts-expect-error a change in place would not be seen, so assign a new array
	many.value.push('italic');

	// The compiler checks markup the same way. Every kind of group fits the same parts.
	Root(internals, { of: one });
	Root(internals, { of: many });
	Item(internals, { of: one, value: 'right' });
	Item(internals, { of: optional, value: 'right' });
	Item(internals, { of: many, value: 'italic' });
	// @ts-expect-error not an item
	Item(internals, { of: one, value: 'rigth' });
	// @ts-expect-error not an item
	Item(internals, { of: optional, value: 'rigth' });
	// @ts-expect-error not an item
	Item(internals, { of: many, value: 'itallic' });
	// @ts-expect-error the group decides what is on
	Item(internals, { of: one, value: 'left', 'aria-pressed': true });

	// @ts-expect-error every rule must be stated
	useOne<'left'>('left', () => ({ orientation: 'horizontal' }));
}
