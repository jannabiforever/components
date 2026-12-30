// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import ToggleGroup from './ToggleGroup.svelte';
import ToggleGroupIconItem from './ToggleGroupIconItem.svelte';
import ToggleGroupItem from './ToggleGroupItem.svelte';
import { useToggleGroupMany, useToggleGroupOne, useToggleGroupOptional } from './use-toggle-group.js';

declare const children: Snippet;
declare const internals: Parameters<typeof ToggleGroup>[0];

export function wrong() {
	const align = useToggleGroupOne<'left' | 'right'>('left');
	const marks = useToggleGroupMany<'bold' | 'italic'>();
	const view = useToggleGroupOptional<'list' | 'grid'>();
	view.value = undefined;

	ToggleGroup(internals, { of: align, variant: 'outline', size: 'lg', joined: true });
	ToggleGroupItem(internals, { of: align, value: 'right' });
	ToggleGroupIconItem(internals, { of: marks, value: 'bold', label: 'Bold', children });

	// @ts-expect-error not a variant
	ToggleGroup(internals, { of: align, variant: 'ghost' });
	// @ts-expect-error not an item
	ToggleGroupItem(internals, { of: align, value: 'rigth' });
	// @ts-expect-error not an item
	ToggleGroupIconItem(internals, { of: marks, value: 'itallic', label: 'Italic', children });
	// @ts-expect-error an icon alone needs a label
	ToggleGroupIconItem(internals, { of: marks, value: 'bold', children });
	// @ts-expect-error one item is always on
	align.value = undefined;
	// @ts-expect-error not a rule
	useToggleGroupOne('a', () => ({ orientation: 'diagonal' }));
}
