<script lang="ts" generics="const Entry extends SelectEntry">
	import {
		createSelect,
		selectEntries,
		type SelectEntry,
		type SelectItemOf
	} from '@jannabiforever/headless-ui/select';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import SelectView from './SelectView.svelte';
	import type { SelectProps } from './types.js';

	let { value = $bindable(), onvaluechange, options, ...rest }: SelectProps<Entry> = $props();

	const entries = $derived(selectEntries(options));
	const id = $props.id();
	const initial = value;
	// Pressing the label only focuses, like the label of a native select.
	const control = buttonControl({ role: 'combobox', labelClick: 'focus' }, () => rest);
	const select = createSelect<SelectItemOf<Entry>>(() => ({
		id,
		options: entries,
		value,
		onvaluechange(next) {
			value = next;
			onvaluechange?.(next);
		},
		ends: 'stop',
		disabled: Boolean(control.props.disabled)
	}));
</script>

<SelectView {...rest} options={entries} {select} control={control.props} onreset={() => (value = initial)}>
	{#snippet summary(chosen, item)}
		{#each chosen as one (one.value)}
			{#if item}{@render item(one)}{:else}{one.label}{/if}
		{/each}
	{/snippet}
</SelectView>
