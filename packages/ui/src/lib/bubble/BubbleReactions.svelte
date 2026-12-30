<script lang="ts">
	import type { BubbleReactionsKind, BubbleReactionsProps } from './types.js';

	const roles = { summary: 'img', controls: 'group' } as const satisfies Record<
		BubbleReactionsKind,
		string
	>;

	let {
		kind,
		label,
		side = 'bottom',
		align = 'end',
		class: className,
		children,
		...rest
	}: BubbleReactionsProps = $props();
</script>

<div
	{...rest}
	class={['reactions', className]}
	role={roles[kind]}
	aria-label={label}
	data-kind={kind}
	data-side={side}
	data-align={align}
>
	{@render children()}
</div>

<style>
	/* The row covers the bubble's edge, so leave room between bubbles that have one. */
	.reactions {
		position: absolute;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--ui-space);
		width: max-content;
		padding: calc(var(--ui-space) * 0.5) calc(var(--ui-space) * 1.5);
		border-radius: var(--ui-radius-full);
		background: var(--ui-muted);
		box-shadow: 0 0 0 3px var(--ui-background);
		color: var(--ui-foreground);
		font-size: var(--ui-text-sm);
	}

	.reactions[data-kind='controls'] {
		padding: 0;
	}

	.reactions[data-side='top'] {
		top: 0;
		transform: translateY(-75%);
	}

	.reactions[data-side='bottom'] {
		bottom: 0;
		transform: translateY(75%);
	}

	.reactions[data-align='start'] {
		inset-inline-start: calc(var(--ui-space) * 3);
	}

	.reactions[data-align='end'] {
		inset-inline-end: calc(var(--ui-space) * 3);
	}
</style>
