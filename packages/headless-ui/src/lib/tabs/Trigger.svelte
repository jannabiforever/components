<script lang="ts" generics="Value extends string">
	import { press } from '../press.svelte.js';
	import type { TabsTriggerProps } from './types.js';

	const uid = $props.id();
	let {
		of,
		value,
		disabled = false,
		id: givenId,
		children,
		...rest
	}: TabsTriggerProps<Value> = $props();

	const id = $derived(givenId ?? uid);
	const selected = $derived(of.value === value);
	// A natively disabled button cannot take focus, so one that can be reached is only marked.
	const reach = $derived(of.rules.disabledItems === 'reach');
	const item = $derived(of.group.item);

	$effect(() => of.mount('trigger', value, id));
</script>

<button
	{...rest}
	{id}
	type="button"
	role="tab"
	aria-selected={selected}
	aria-controls={of.idOf('panel', value)}
	disabled={disabled && !reach}
	aria-disabled={disabled && reach ? true : undefined}
	{@attach press(() => ({ disabled, onpress: () => of.act('press', value) }))}
	{@attach item(() => ({
		disabled,
		current: selected,
		onmove: () => {
			if (!disabled) of.act('key-move', value);
		}
	}))}
>
	{@render children?.()}
</button>
