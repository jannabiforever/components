<script lang="ts">
	import type { CodeBlockProps } from './types.js';

	let {
		variant = 'default',
		size = 'default',
		children,
		class: className,
		...rest
	}: CodeBlockProps = $props();
</script>

<div
	{...rest}
	class={['code-block', className]}
	data-code-block
	data-variant={variant}
	data-size={size}
>
	{@render children()}
</div>

<style>
	.code-block {
		/* Read by the parts inside. */
		--_code-pad: calc(var(--ui-space) * 4);
		--_code-text: var(--ui-text-sm);
		position: relative;
		min-inline-size: 0;
		overflow: clip;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-card);
		color: var(--ui-card-foreground);
		font-size: var(--ui-text-sm);
	}
	.code-block[data-size='sm'] {
		--_code-pad: calc(var(--ui-space) * 2.5);
		--_code-text: var(--ui-text-xs);
		border-radius: var(--ui-radius-md);
		font-size: var(--ui-text-xs);
	}
	.code-block[data-variant='destructive'] {
		border-color: color-mix(in oklab, var(--ui-destructive) 40%, transparent);
		color: var(--ui-destructive);
	}
</style>
