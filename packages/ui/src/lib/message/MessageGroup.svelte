<script lang="ts">
	import { setPlacement } from './context.js';
	import type { MessageGroupProps } from './types.js';

	let { align = 'start', class: className, children, ...rest }: MessageGroupProps = $props();

	setPlacement({
		from: 'group',
		get align() {
			return align;
		}
	});
</script>

<div {...rest} class={['group', className]} data-align={align}>
	{@render children()}
</div>

<style>
	.group {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		row-gap: calc(var(--ui-space) * 2);
		width: 100%;
		min-width: 0;
	}

	.group[data-align='end'] {
		grid-template-columns: minmax(0, 1fr) auto;
	}

	.group > :global(*) {
		grid-column: 1 / -1;
	}

	/* One avatar column for the whole group. */
	.group > :global([data-message]) {
		grid-template-columns: subgrid;
		row-gap: 0;
	}
</style>
