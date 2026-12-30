<script lang="ts">
	import { createCheckboxItem } from '@jannabiforever/headless-ui/menu';
	import { Icon } from '../icon/index.js';
	import MenuRow from './MenuRow.svelte';
	import type { MenuCheckboxItemProps } from './types.js';

	let {
		checked = $bindable(false),
		oncheckedchange,
		disabled,
		onselect,
		then,
		textValue,
		class: className,
		children,
		...rest
	}: MenuCheckboxItemProps = $props();
	const item = createCheckboxItem(() => ({
		checked,
		oncheckedchange: (next) => {
			checked = next;
			oncheckedchange?.(next);
		},
		disabled,
		onselect,
		then,
		text: textValue
	}));
</script>

<MenuRow attributes={{ ...rest, ...item.props }} inset class={className}>
	{#snippet mark()}
		{#if checked}<Icon name={checked === 'indeterminate' ? 'minus' : 'check'} />{/if}
	{/snippet}
	{@render children()}
</MenuRow>
