<script lang="ts">
	import type { TableHeadProps } from './types.js';

	let {
		scope = 'col',
		align = 'start',
		children,
		class: className,
		...rest
	}: TableHeadProps = $props();
</script>

<th {...rest} {scope} class={['head', className]} data-align={align}>{@render children()}</th>

<style>
	.head {
		height: calc(var(--ui-space) * 10);
		padding: 0 calc(var(--ui-space) * 2);
		font-weight: 500;
		text-align: start;
		vertical-align: middle;
		white-space: nowrap;
	}
	.head[data-align='center'] {
		text-align: center;
	}
	.head[data-align='end'] {
		text-align: end;
	}
</style>
