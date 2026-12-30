<script lang="ts">
	import type { FieldGroupProps } from './types.js';

	let { children, class: className, ...rest }: FieldGroupProps = $props();
</script>

<div {...rest} class={['field-group', className]}>{@render children()}</div>

<style>
	.field-group {
		container: field-group / inline-size;
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 6);
		width: 100%;
	}
	.field-group > :global(.field-group) {
		gap: calc(var(--ui-space) * 4);
	}
</style>
