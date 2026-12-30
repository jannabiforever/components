<script lang="ts">
	import { createMenuItem } from '@jannabiforever/headless-ui/menu';
	import MenuRow from './MenuRow.svelte';
	import type { MenuItemProps } from './types.js';

	let {
		disabled,
		onselect,
		then,
		textValue,
		variant,
		inset,
		class: className,
		children,
		...rest
	}: MenuItemProps = $props();
	const item = createMenuItem(() => ({ disabled, onselect, then, text: textValue }));
</script>

<MenuRow attributes={{ ...rest, ...item.props }} {variant} {inset} class={className}>
	{@render children()}
</MenuRow>
