<script lang="ts">
	import type { FieldContentProps } from './types.js';

	let { children, class: className, ...rest }: FieldContentProps = $props();
</script>

<div {...rest} class={['field-content', className]}>{@render children()}</div>

<style>
	.field-content {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 1.5);
		min-width: 0;
		line-height: 1.375;
	}
</style>
