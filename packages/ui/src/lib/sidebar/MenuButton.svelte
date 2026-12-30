<script lang="ts">
	import { Button } from '@jannabiforever/headless-ui/button';
	import * as Tooltip from '../tooltip/index.js';
	import { getRoot } from './root.js';
	import styles from './sidebar.module.css';
	import type { SidebarMenuButtonProps } from './types.js';

	let {
		size = 'default',
		variant = 'default',
		tooltip,
		class: className,
		...rest
	}: SidebarMenuButtonProps = $props();

	const root = getRoot();
	const tip = Tooltip.use({ openDelay: 0 });
	const tipText = $derived(root.icons ? tooltip : undefined);
</script>

<Button
	{...rest}
	class={[styles.row, className]}
	data-size={size}
	data-variant={variant}
	{@attach tipText !== undefined && tip.trigger}
/>
{#if tipText !== undefined}
	<Tooltip.Content of={tip} side={root.side === 'left' ? 'right' : 'left'}>{tipText}</Tooltip.Content>
{/if}
