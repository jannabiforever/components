<script lang="ts">
	import type { TableRowProps } from './types.js';

	let { children, class: className, ...rest }: TableRowProps = $props();
</script>

<tr {...rest} class={['row', className]}>{@render children()}</tr>

<style>
	.row {
		border-block-end: 1px solid var(--ui-border);
		transition: background-color var(--ui-duration) var(--ui-ease);
	}
	:global(:where(tbody)) > .row:hover {
		background: color-mix(in oklab, var(--ui-muted) 50%, transparent);
	}
	.row[data-state='selected'],
	.row[aria-selected='true'] {
		background: var(--ui-muted);
	}
</style>
