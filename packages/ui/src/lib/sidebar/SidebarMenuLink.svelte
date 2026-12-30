<script lang="ts">
	import { TooltipContent, useTooltip } from '../tooltip/index.js';
	import { getRoot } from './root.js';
	import styles from './sidebar.module.css';
	import type { SidebarMenuLinkProps } from './types.js';

	let {
		current = false,
		size = 'default',
		variant = 'default',
		tooltip,
		children,
		class: className,
		...rest
	}: SidebarMenuLinkProps = $props();

	const root = getRoot();
	const tip = useTooltip({ openDelay: 0 });
	const tipText = $derived(root.icons ? tooltip : undefined);
</script>

<a
	{...rest}
	aria-current={current ? 'page' : undefined}
	class={[styles.row, className]}
	data-size={size}
	data-variant={variant}
	{@attach tipText !== undefined && tip.trigger}
>
	{@render children()}
</a>
{#if tipText !== undefined}
	<TooltipContent of={tip} side={root.side === 'left' ? 'right' : 'left'}>{tipText}</TooltipContent>
{/if}
