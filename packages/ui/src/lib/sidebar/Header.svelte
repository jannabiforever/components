<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarSectionProps } from './types.js';

	let { children, class: className, ...rest }: SidebarSectionProps = $props();
</script>

<div {...rest} class={[styles.header, className]}>{@render children()}</div>
