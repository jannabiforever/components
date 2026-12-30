<script lang="ts" generics="Id extends string">
	import type { MessageScrollerItemProps } from './types.js';

	let {
		of,
		messageId,
		anchor,
		children,
		class: className,
		...rest
	}: MessageScrollerItemProps<Id> = $props();
</script>

<div {...rest} {...of.item(messageId, { anchor })} class={['item', className]}>
	{@render children()}
</div>

<style>
	.item {
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
