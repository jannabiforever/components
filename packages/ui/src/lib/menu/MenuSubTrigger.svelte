<script lang="ts">
	import { createSubmenuTrigger } from '@jannabiforever/headless-ui/menu';
	import { Icon } from '../icon/index.js';
	import MenuRow from './MenuRow.svelte';
	import type { MenuSubTriggerProps } from './types.js';

	let {
		disabled,
		textValue,
		inset,
		class: className,
		children,
		...rest
	}: MenuSubTriggerProps = $props();
	const item = createSubmenuTrigger(() => ({ disabled, text: textValue }));
</script>

<MenuRow attributes={{ ...rest, ...item.props }} {inset} class={className}>
	{@render children()}
	<span class="arrow"><Icon name="chevron-right" /></span>
</MenuRow>

<style>
	.arrow {
		display: flex;
		margin-inline-start: auto;
	}
	.arrow:dir(rtl) {
		scale: -1 1;
	}
</style>
