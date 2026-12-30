<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/resizable';
	import type { ResizableGroupProps } from './types.js';
	import styles from './resizable.module.css';

	let {
		orientation = 'horizontal',
		step = '5%',
		class: className,
		...rest
	}: ResizableGroupProps = $props();
</script>

<Headless.Group {...rest} {orientation} {step} class={[styles.group, className]} />
