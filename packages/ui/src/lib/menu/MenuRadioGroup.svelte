<script lang="ts" generics="T">
	import MenuGroup from './MenuGroup.svelte';
	import MenuRadioItem from './MenuRadioItem.svelte';
	import type { MenuRadioGroupProps } from './types.js';

	let {
		options,
		value = $bindable(),
		onvaluechange,
		isDisabled,
		then,
		label,
		children: option,
		...rest
	}: MenuRadioGroupProps<T> = $props();

	function choose(next: T) {
		value = next;
		onvaluechange?.(next);
	}
</script>

<MenuGroup {...rest}>
	{@render label?.()}
	{#each options as each (each)}
		<MenuRadioItem
			checked={each === value}
			onchoose={() => choose(each)}
			disabled={isDisabled?.(each)}
			{then}
		>
			{@render option(each)}
		</MenuRadioItem>
	{/each}
</MenuGroup>
