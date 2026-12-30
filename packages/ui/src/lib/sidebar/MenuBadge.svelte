<!-- A count at the end of a row. Goes in a `MenuItem`, after its button or link. -->
<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarSectionProps } from './types.js';

	let { children, class: className, ...rest }: SidebarSectionProps = $props();
</script>

<div {...rest} class={[styles.badge, className]}>{@render children()}</div>
