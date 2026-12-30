// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';
import { createRadio, createRadioGroup, useRadioGroup } from './index.js';

export function uses() {
	const plan = useRadioGroup<'free' | 'pro'>('free');
	plan.value satisfies 'free' | 'pro';
	plan.value = 'pro';
	// @ts-expect-error not an option
	plan.value = 'por';
	// @ts-expect-error a group that starts with a choice always has one
	plan.value = undefined;
	// @ts-expect-error not an option
	useRadioGroup<'free' | 'pro'>('team');

	const size = useRadioGroup<'s' | 'm'>();
	// @ts-expect-error nothing is chosen at first
	size.value satisfies 's' | 'm';
	size.value = undefined;

	createRadioGroup(plan, 'id', () => ({
		ends: 'wrap',
		onvaluechange: (value) => void (value satisfies 'free' | 'pro')
	})).props satisfies HTMLAttributes<HTMLElement>;
	createRadioGroup(size, 'id', () => ({
		ends: 'stop',
		onvaluechange: (value) => void (value satisfies 's' | 'm')
	}));
	// @ts-expect-error what happens at the ends must be stated
	createRadioGroup(plan, 'id', () => ({}));

	createRadio(plan, () => 'pro', () => ({})).props satisfies HTMLInputAttributes;
	createRadio(size, () => 'm', () => ({}));
	// @ts-expect-error not an option
	createRadio(plan, () => 'por', () => ({}));
	// @ts-expect-error required belongs to the group
	createRadio(plan, () => 'pro', () => ({ required: true }));
}
