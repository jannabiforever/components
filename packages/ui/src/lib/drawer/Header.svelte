<script lang="ts">
	import styles from './drawer.module.css';
	import type { DrawerSectionProps } from './types.js';

	let { children, class: className, ...rest }: DrawerSectionProps = $props();
</script>

<div {...rest} class={[styles.header, className]}>{@render children()}</div>
