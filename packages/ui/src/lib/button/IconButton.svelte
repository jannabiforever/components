<script lang="ts">
	import { Button } from '@jannabiforever/headless-ui/button';
	import type { IconButtonProps } from './types.js';
	import styles from './button.module.css';

	let {
		label,
		variant = 'default',
		size = 'default',
		class: className,
		...rest
	}: IconButtonProps = $props();
</script>

<Button
	{...rest}
	aria-label={label}
	class={[styles.button, className]}
	data-variant={variant}
	data-size={size}
	data-icon-only=""
/>
