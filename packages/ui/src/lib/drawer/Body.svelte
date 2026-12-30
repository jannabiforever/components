<!-- The part that scrolls when the drawer is too small, between the header and the footer. -->
<script lang="ts">
	import styles from './drawer.module.css';
	import type { DrawerSectionProps } from './types.js';

	let { children, class: className, ...rest }: DrawerSectionProps = $props();
</script>

<div {...rest} class={[styles.body, className]}>{@render children()}</div>
