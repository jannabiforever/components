<script lang="ts">
	import { getPlacement } from '../message/context.js';
	import type { BubbleProps } from './types.js';

	let {
		variant = 'default',
		align,
		class: className,
		children,
		...rest
	}: BubbleProps = $props();

	const message = getPlacement();
	const side = $derived(align ?? message?.align ?? 'start');
</script>

<div {...rest} class={['bubble', className]} data-variant={variant} data-align={side}>
	{@render children()}
</div>

<style>
	.bubble {
		--_bubble-padding: calc(var(--ui-space) * 2) calc(var(--ui-space) * 3);
		--_bubble-radius: var(--ui-radius-xl);
		--_bubble-border: transparent;

		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--ui-space);
		box-sizing: border-box;
		width: fit-content;
		min-width: 0;
		max-width: 80%;
	}

	/* An auto margin works in block, flex and grid parents; align-self would need a flex column. */
	.bubble[data-align='end'] {
		align-items: flex-end;
		margin-inline-start: auto;
	}

	.bubble[data-variant='default'] {
		--_bubble-background: var(--ui-primary);
		--_bubble-background-hover: color-mix(in oklab, var(--ui-primary) 90%, transparent);
		--_bubble-foreground: var(--ui-primary-foreground);
	}

	.bubble[data-variant='secondary'] {
		--_bubble-background: var(--ui-secondary);
		--_bubble-background-hover: color-mix(in oklab, var(--ui-secondary) 95%, var(--ui-foreground));
		--_bubble-foreground: var(--ui-secondary-foreground);
	}

	.bubble[data-variant='muted'] {
		--_bubble-background: var(--ui-muted);
		--_bubble-background-hover: color-mix(in oklab, var(--ui-muted) 95%, var(--ui-foreground));
		--_bubble-foreground: var(--ui-foreground);
	}

	.bubble[data-variant='tinted'] {
		--_bubble-background: color-mix(in oklab, var(--ui-primary) 15%, var(--ui-background));
		--_bubble-background-hover: color-mix(in oklab, var(--ui-primary) 25%, var(--ui-background));
		--_bubble-foreground: var(--ui-foreground);
	}

	.bubble[data-variant='outline'] {
		--_bubble-border: var(--ui-border);
		--_bubble-background: var(--ui-background);
		--_bubble-background-hover: var(--ui-muted);
		--_bubble-foreground: var(--ui-foreground);
	}

	.bubble[data-variant='ghost'] {
		--_bubble-padding: 0;
		--_bubble-radius: 0;
		--_bubble-background: transparent;
		--_bubble-background-hover: var(--ui-muted);
		--_bubble-foreground: var(--ui-foreground);

		max-width: 100%;
	}

	.bubble[data-variant='destructive'] {
		--_bubble-background: color-mix(in oklab, var(--ui-destructive) 10%, var(--ui-background));
		--_bubble-background-hover: color-mix(in oklab, var(--ui-destructive) 20%, var(--ui-background));
		/* The plain red is under 4.5:1 on its own hover tint. */
		--_bubble-foreground: color-mix(in oklab, var(--ui-destructive) 85%, var(--ui-foreground));
	}
</style>
