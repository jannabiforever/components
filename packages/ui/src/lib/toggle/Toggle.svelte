<script lang="ts">
	import { Toggle } from '@jannabiforever/headless-ui/toggle';
	import type { ToggleProps } from './types.js';
	import styles from './toggle.module.css';

	let {
		on = $bindable(),
		variant = 'default',
		size = 'default',
		class: className,
		...rest
	}: ToggleProps = $props();
</script>

<Toggle
	{...rest}
	bind:on
	class={[styles.toggle, className]}
	data-variant={variant}
	data-size={size}
/>
