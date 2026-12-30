<script lang="ts">
	import { Button } from '@jannabiforever/headless-ui/button';
	import styles from './sidebar.module.css';
	import type { SidebarMenuButtonProps } from './types.js';

	let {
		size = 'default',
		variant = 'default',
		class: className,
		...rest
	}: SidebarMenuButtonProps = $props();
</script>

<Button {...rest} class={[styles.row, className]} data-size={size} data-variant={variant} />
