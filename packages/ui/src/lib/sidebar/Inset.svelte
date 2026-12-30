<!-- The page beside the sidebar. Put your `<main>` in it. -->
<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarSectionProps } from './types.js';

	let { children, class: className, ...rest }: SidebarSectionProps = $props();
</script>

<div {...rest} class={[styles.inset, className]}>{@render children()}</div>
