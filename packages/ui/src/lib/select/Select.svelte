<script lang="ts" generics="const Item extends SelectItem">
	import { createSelect, type SelectItem } from '@jannabiforever/headless-ui/select';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import SelectView from './SelectView.svelte';
	import type { SelectProps } from './types.js';

	let { value = $bindable(), onchange, ...rest }: SelectProps<Item> = $props();

	const id = $props.id();
	const initial = value;
	// Pressing the label only focuses, like the label of a native select.
	const control = buttonControl({ role: 'combobox', labelClick: 'focus' }, () => rest);
	const select = createSelect<Item>(() => ({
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
	{#snippet summary(chosen, item)}
		{#each chosen as one (one.value)}
			{#if item}{@render item(one)}{:else}{one.label}{/if}
		{/each}
	{/snippet}
</SelectView>
