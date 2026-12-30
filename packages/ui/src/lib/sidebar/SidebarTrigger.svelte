<script lang="ts">
	import { use } from '@jannabiforever/headless-ui/sidebar';
	import { IconButton } from '../button/index.js';
	import { IconFrame } from '../icon/index.js';
	import styles from './sidebar.module.css';
	import type { SidebarTriggerProps } from './types.js';

	let {
		variant = 'ghost',
		size = 'sm',
		children,
		class: className,
		...rest
	}: SidebarTriggerProps = $props();
	const sidebar = use();
</script>

<IconButton {...rest} {...sidebar.trigger} {variant} {size} class={[styles.trigger, className]}>
	{#if children}
		{@render children()}
	{:else}
		<IconFrame><path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16" /></IconFrame>
	{/if}
</IconButton>
