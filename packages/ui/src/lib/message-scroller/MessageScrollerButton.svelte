<!--
@component
Floats over an edge of the messages and scrolls there. It is hidden when already there.
-->
<script lang="ts" generics="Id extends string">
	import { IconButton } from '../button/index.js';
	import { IconFrame } from '../icon/index.js';
	import type { MessageScrollerButtonProps } from './types.js';
	import styles from './message-scroller-button.module.css';

	let {
		of,
		to = 'end',
		variant = 'outline',
		size = 'sm',
		class: className,
		children,
		...rest
	}: MessageScrollerButtonProps<Id> = $props();
</script>

<IconButton
	{...rest}
	{...to === 'end' ? of.endButton : of.startButton}
	{variant}
	{size}
	class={[styles.button, className]}
>
	{#if children}
		{@render children()}
	{:else}
		<IconFrame>
			<path d={to === 'end' ? 'M12 5v14M5 12l7 7 7-7' : 'M12 19V5M5 12l7-7 7 7'} />
		</IconFrame>
	{/if}
</IconButton>
