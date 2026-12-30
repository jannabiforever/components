<script lang="ts">
	import { createMenuItem } from '@jannabiforever/headless-ui/menu';
	import MenuRow from './MenuRow.svelte';
	import type { MenuLinkItemProps } from './types.js';

	let {
		href,
		disabled,
		onselect,
		then,
		textValue,
		variant,
		inset,
		class: className,
		children,
		...rest
	}: MenuLinkItemProps = $props();
	const item = createMenuItem(() => ({ disabled, onselect, then, text: textValue }));
</script>

<MenuRow attributes={{ ...rest, ...item.props }} {href} {variant} {inset} class={className}>
	{@render children()}
</MenuRow>
