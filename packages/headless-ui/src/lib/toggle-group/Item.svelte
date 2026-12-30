<script lang="ts" generics="Value extends string">
	import { press } from '../press.svelte.js';
	import type { ToggleGroupItemProps } from './types.js';

	let {
		of,
		value,
		disabled: itemDisabled = false,
		children,
		...rest
	}: ToggleGroupItemProps<Value> = $props();

	const disabled = $derived(itemDisabled || Boolean(of.options.disabled));
	// A natively disabled button cannot take focus, so one that can be reached is only marked.
	const reach = $derived(of.options.disabledItems === 'reach');
	const item = $derived(of.group.item);
</script>

<button
	{...rest}
	type="button"
	aria-pressed={of.isOn(value)}
	disabled={disabled && !reach}
	aria-disabled={disabled && reach ? true : undefined}
	{@attach press(() => ({ disabled, onpress: () => of.press(value) }))}
	{@attach item(() => ({ disabled, current: of.isOn(value) }))}
>
	{@render children?.()}
</button>
