<script lang="ts" generics="const Item extends SelectItem">
	import { createSelect, type SelectItem } from '@jannabiforever/headless-ui/select';
	import SelectView from './SelectView.svelte';
	import type { SelectProps } from './types.js';

	let { value = $bindable(), onchange, ...rest }: SelectProps<Item> = $props();

	const id = $props.id();
	const initial = value;
	const select = createSelect<Item>(() => ({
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
	{#snippet summary(chosen, item)}
		{#each chosen as one (one.value)}
			{#if item}{@render item(one)}{:else}{one.label}{/if}
		{/each}
	{/snippet}
</SelectView>
