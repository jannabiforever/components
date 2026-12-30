<script lang="ts" generics="const Item extends SelectItem">
	import { createMultiSelect, type SelectItem } from '@jannabiforever/headless-ui/select';
	import SelectView from './SelectView.svelte';
	import type { MultiSelectProps } from './types.js';

	let { value = $bindable([]), onchange, ...rest }: MultiSelectProps<Item> = $props();

	const id = $props.id();
	const initial = value;
	const select = createMultiSelect<Item>(() => ({
		id,
		options: rest.options,
		value,
		onchange(next) {
			value = next;
			onchange?.(next);
		},
		edge: 'stop',
		disabled: Boolean(rest.disabled)
	}));
</script>

<SelectView {...rest} {select} onreset={() => (value = initial)}>
	{#snippet summary(chosen)}{chosen.map((one) => one.label).join(', ')}{/snippet}
</SelectView>
