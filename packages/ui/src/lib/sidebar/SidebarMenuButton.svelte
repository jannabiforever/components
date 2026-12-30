<script lang="ts">
	import { Button } from '@jannabiforever/headless-ui/button';
	import { TooltipContent, useTooltip } from '../tooltip/index.js';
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
	const tip = useTooltip({ openDelay: 0 });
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
	<TooltipContent of={tip} side={root.side === 'left' ? 'right' : 'left'}>{tipText}</TooltipContent>
{/if}
