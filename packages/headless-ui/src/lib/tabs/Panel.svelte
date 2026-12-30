<script lang="ts" generics="Value extends string">
	import type { TabsPanelProps } from './types.js';

	const uid = $props.id();
	let {
		of,
		value,
		inactive,
		id: givenId,
		children,
		...rest
	}: TabsPanelProps<Value> = $props();

	const id = $derived(givenId ?? uid);
	const selected = $derived(of.value === value);

	$effect(() => of.mount('panel', value, id));
</script>

<!-- In the tab order, so that a panel with nothing to focus can still be read and scrolled by
	keyboard. Pass `tabindex={undefined}` if it starts with a control. -->
<div
	tabindex="0"
	{...rest}
	{id}
	role="tabpanel"
	aria-labelledby={of.idOf('trigger', value)}
	hidden={!selected}
>
	{#if selected || inactive === 'keep'}{@render children()}{/if}
</div>
