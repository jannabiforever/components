<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/toggle-group';
	import type { ToggleGroupProps } from './types.js';
	import styles from './toggle-group.module.css';

	let {
		variant = 'default',
		size = 'default',
		joined = false,
		class: className,
		...rest
	}: ToggleGroupProps<Value> = $props();
</script>

<Headless.Root
	{...rest}
	class={[styles.group, className]}
	data-variant={variant}
	data-size={size}
	data-joined={joined ? '' : undefined}
/>
