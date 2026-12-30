<script lang="ts">
	import type { FieldLegendProps } from './types.js';

	let { children, variant = 'legend', class: className, ...rest }: FieldLegendProps = $props();
</script>

<legend {...rest} class={['field-legend', className]} data-variant={variant}>
	{@render children()}
</legend>

<style>
	.field-legend {
		/* A legend is outside the fieldset's flex layout, so `gap` does not reach it. */
		margin-bottom: calc(var(--ui-space) * 3);
		padding: 0;
		font-size: var(--ui-text-md);
		font-weight: 500;
	}
	.field-legend[data-variant='label'] {
		font-size: var(--ui-text-sm);
	}
	.field-legend + :global(.field-description) {
		margin-top: calc(var(--ui-space) * -2);
	}
</style>
