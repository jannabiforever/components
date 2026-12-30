<script lang="ts" generics="const Item extends SelectItem">
	import { createMultiSelect, type SelectItem } from '@jannabiforever/headless-ui/select';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import SelectView from './SelectView.svelte';
	import type { MultiSelectProps } from './types.js';

	let { value = $bindable([]), onchange, ...rest }: MultiSelectProps<Item> = $props();

	const id = $props.id();
	const initial = value;
	// Pressing the label only focuses, like the label of a native select.
	const control = buttonControl({ role: 'combobox', labelClick: 'focus' }, () => rest);
	const select = createMultiSelect<Item>(() => ({
		id,
		options: rest.options,
		value,
		onchange(next) {
			value = next;
			onchange?.(next);
		},
		edge: 'stop',
		disabled: Boolean(control.props.disabled)
	}));
</script>

<SelectView {...rest} {select} control={control.props} onreset={() => (value = initial)}>
	{#snippet summary(chosen)}{chosen.map((one) => one.label).join(', ')}{/snippet}
</SelectView>
