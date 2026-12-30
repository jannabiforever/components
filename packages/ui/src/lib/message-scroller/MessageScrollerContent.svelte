<script lang="ts" generics="Id extends string">
	import type { MessageScrollerContentProps } from './types.js';

	let { of, children, class: className, ...rest }: MessageScrollerContentProps<Id> = $props();
</script>

<div {...rest} {...of.content} class={['content', className]}>{@render children()}</div>

<style>
	.content {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 6);
		padding: calc(var(--ui-space) * 4);
	}
</style>
