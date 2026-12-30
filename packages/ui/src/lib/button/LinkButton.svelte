<script lang="ts">
	import type { LinkButtonProps } from './types.js';
	import styles from './button.module.css';

	let {
		variant = 'default',
		size = 'default',
		class: className,
		children,
		...rest
	}: LinkButtonProps = $props();
</script>

<a {...rest} class={[styles.button, className]} data-variant={variant} data-size={size}>
	{@render children()}
</a>
