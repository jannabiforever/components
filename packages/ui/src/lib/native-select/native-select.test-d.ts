// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { NativeSelect, NativeSelectGroup, NativeSelectItem } from './index.js';

type Fruit = 'apple' | 'banana';
type Props = ComponentProps<typeof NativeSelect<NativeSelectItem<Fruit>>>;
declare const options: readonly NativeSelectItem<Fruit>[];

export const right: Props = {
	options,
	value: 'apple',
	size: 'sm',
	autocomplete: 'off',
	onvaluechange: (value) => value satisfies Fruit
};
export const grouped: ComponentProps<
	typeof NativeSelect<NativeSelectGroup<NativeSelectItem<Fruit>>>
> = { options: [{ label: 'Fruit', items: options }], value: 'apple' };

// @ts-expect-error not one of the options
export const wrongValue: Props = { options, value: 'carrot' };
// @ts-expect-error `undefined` is nothing chosen
export const nullValue: Props = { options, value: null };
// @ts-expect-error not a size
export const rows: Props = { options, size: 4 };
// @ts-expect-error one value only
export const many: Props = { options, multiple: true };
// @ts-expect-error a reset goes back to the first `value`
export const defaultValue: Props = { options, defaultValue: 'apple' };
// @ts-expect-error an option needs a label
export const noLabel: Props = { options: [{ value: 'apple' }] };
// @ts-expect-error a form could not send this
export type ObjectValue = ComponentProps<typeof NativeSelect<{ value: { id: 1 }; label: 'One' }>>;
