<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/resizable';
	import type { ResizablePanelProps } from './types.js';
	import styles from './resizable.module.css';

	let {
		size = $bindable(),
		collapsed = $bindable(),
		minSize = '0%',
		belowMin = 'stop',
		class: className,
		...rest
	}: ResizablePanelProps = $props();
</script>

<Headless.Panel
	{...rest}
	bind:size
	bind:collapsed
	{minSize}
	{belowMin}
	class={[styles.panel, className]}
/>
