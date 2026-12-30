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
		/* The bubbles' 80% limit needs a width that does not depend on them. */
		width: 100%;
		min-width: 0;
	}
</style>
