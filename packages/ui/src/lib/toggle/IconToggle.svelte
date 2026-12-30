<script lang="ts">
	import { Toggle } from '@jannabiforever/headless-ui/toggle';
	import type { IconToggleProps } from './types.js';
	import styles from './toggle.module.css';

	let {
		on = $bindable(),
		label,
		variant = 'default',
		size = 'default',
		class: className,
		...rest
	}: IconToggleProps = $props();
</script>

<Toggle
	{...rest}
	bind:on
	aria-label={label}
	class={[styles.toggle, className]}
	data-variant={variant}
	data-size={size}
	data-icon-only=""
/>
