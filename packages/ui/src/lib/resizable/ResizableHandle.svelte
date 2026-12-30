<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/resizable';
	import { IconFrame } from '../icon/index.js';
	import type { ResizableHandleProps } from './types.js';
	import styles from './resizable.module.css';

	let { grip = false, class: className, ...rest }: ResizableHandleProps = $props();
</script>

<Headless.Handle {...rest} class={[styles.handle, className]}>
	{#if grip}
		<span class={styles.grip}>
			<IconFrame><path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01" /></IconFrame>
		</span>
	{/if}
</Headless.Handle>
