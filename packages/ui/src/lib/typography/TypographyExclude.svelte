<script lang="ts">
	import type { TypographyExcludeProps } from './types.js';

	let { children, class: className, ...rest }: TypographyExcludeProps = $props();
</script>

<div {...rest} class={['typography-exclude', className]} data-typography="exclude">
	{@render children()}
</div>

<style>
	/* Text settings inherit, so excluding the rules is not enough. */
	.typography-exclude {
		font-size: var(--ui-text-md);
		line-height: normal;
	}
</style>
