<!-- The part that scrolls, between the header and the footer. -->
<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarSectionProps } from './types.js';

	let { children, class: className, ...rest }: SidebarSectionProps = $props();
</script>

<div {...rest} class={[styles.body, className]}>{@render children()}</div>
