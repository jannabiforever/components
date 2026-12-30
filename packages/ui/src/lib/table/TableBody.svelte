<script lang="ts">
	import type { TableBodyProps } from './types.js';

	let { children, class: className, ...rest }: TableBodyProps = $props();
</script>

<tbody {...rest} class={['body', className]}>{@render children()}</tbody>

<style>
	.body > :global(tr:last-child) {
		border-block-end: 0;
	}
</style>
