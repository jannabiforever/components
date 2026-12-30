<script lang="ts">
	import { Button } from '@jannabiforever/headless-ui/button';
	import type { ButtonProps } from './types.js';
	import styles from './button.module.css';

	let { variant = 'default', size = 'default', class: className, ...rest }: ButtonProps = $props();
</script>

<Button {...rest} class={[styles.button, className]} data-variant={variant} data-size={size} />
