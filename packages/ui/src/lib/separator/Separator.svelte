<script lang="ts">
	import type { SeparatorProps } from './types.js';

	let { orientation = 'horizontal', decorative = false, class: className, ...rest }: SeparatorProps = $props();
</script>

<hr
	{...rest}
	role={decorative ? 'none' : undefined}
	aria-orientation={!decorative && orientation === 'vertical' ? 'vertical' : undefined}
	data-orientation={orientation}
	class={['separator', className]}
/>

<style>
	/* The line is a border, not a background: forced colours mode removes backgrounds. */
	.separator {
		align-self: stretch;
		margin: 0;
		border: 0 solid var(--ui-border);
	}
	.separator[data-orientation='horizontal'] {
		border-top-width: 1px;
	}
	.separator[data-orientation='vertical'] {
		border-left-width: 1px;
	}
</style>
