<script lang="ts">
	import styles from './sheet.module.css';
	import type { SheetSectionProps } from './types.js';

	let { children, class: className, ...rest }: SheetSectionProps = $props();
</script>

<div {...rest} class={[styles.header, className]}>{@render children()}</div>
