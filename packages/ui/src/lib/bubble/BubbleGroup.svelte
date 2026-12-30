<script lang="ts">
	import type { BubbleGroupProps } from './types.js';

	let { class: className, children, ...rest }: BubbleGroupProps = $props();
</script>

<div {...rest} class={['group', className]}>
	{@render children()}
</div>

<style>
	.group {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
	}
</style>
