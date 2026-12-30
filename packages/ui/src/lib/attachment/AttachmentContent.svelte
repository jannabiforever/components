<script lang="ts">
	import type { AttachmentContentProps } from './types.js';

	let { class: className, children, ...rest }: AttachmentContentProps = $props();
</script>

<div {...rest} class={['content', className]}>
	{@render children()}
</div>

<style>
	.content {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		line-height: 1.35;
	}
</style>
