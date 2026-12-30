<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarMenuProps } from './types.js';

	let { children, class: className, ...rest }: SidebarMenuProps = $props();
</script>

<!-- Safari takes a list without bullets for no list, unless it has the role. -->
<!-- svelte-ignore a11y_no_redundant_roles -->
<ul role="list" {...rest} class={[styles.menu, className]}>{@render children()}</ul>
