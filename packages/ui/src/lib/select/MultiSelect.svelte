<script lang="ts" generics="const Entry extends SelectEntry">
	import {
		createMultiSelect,
		selectEntries,
		type SelectEntry,
		type SelectItemOf
	} from '@jannabiforever/headless-ui/select';
	import { buttonControl } from '@jannabiforever/headless-ui/field';
	import SelectView from './SelectView.svelte';
	import type { MultiSelectProps } from './types.js';

	let { value = $bindable([]), onvaluechange, options, ...rest }: MultiSelectProps<Entry> = $props();

	const entries = $derived(selectEntries(options));
	const id = $props.id();
	const initial = value;
	// Pressing the label only focuses, like the label of a native select.
	const control = buttonControl({ role: 'combobox', labelClick: 'focus' }, () => rest);
	const select = createMultiSelect<SelectItemOf<Entry>>(() => ({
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
	{#snippet summary(chosen)}{chosen.map((one) => one.label).join(', ')}{/snippet}
</SelectView>
