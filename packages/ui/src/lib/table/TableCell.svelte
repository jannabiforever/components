<script lang="ts">
	import type { TableCellProps } from './types.js';

	let { align = 'start', children, class: className, ...rest }: TableCellProps = $props();
</script>

<td {...rest} class={['cell', className]} data-align={align}>{@render children?.()}</td>

<style>
	.cell {
		padding: calc(var(--ui-space) * 2);
		text-align: start;
		vertical-align: middle;
		white-space: nowrap;
	}
	.cell[data-align='center'] {
		text-align: center;
	}
	.cell[data-align='end'] {
		text-align: end;
	}
</style>
