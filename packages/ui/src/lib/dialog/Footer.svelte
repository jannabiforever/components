<script lang="ts">
	import styles from './dialog.module.css';
	import type { DialogFooterProps } from './types.js';

	let { children, class: className, ...rest }: DialogFooterProps = $props();
</script>

<div {...rest} class={[styles.footer, className]}>{@render children()}</div>
