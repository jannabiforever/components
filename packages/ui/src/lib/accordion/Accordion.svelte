<script lang="ts">
	import type { AccordionProps } from './types.js';

	let { variant = 'lines', children, class: className, ...rest }: AccordionProps = $props();
</script>

<div {...rest} data-variant={variant} class={['accordion', className]}>
	{@render children()}
</div>

<style>
	.accordion {
		--_inset: 0;
		width: 100%;
	}
	.accordion[data-variant='bordered'] {
		--_inset: calc(var(--ui-space) * 4);
		box-sizing: border-box;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
	}
</style>
