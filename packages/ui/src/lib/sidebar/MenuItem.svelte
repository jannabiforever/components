<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarMenuItemProps } from './types.js';

	let { children, class: className, ...rest }: SidebarMenuItemProps = $props();
</script>

<li {...rest} class={[styles.item, className]}>{@render children()}</li>
