<!-- The look shared by everything in a menu that can be chosen. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import type { MenuItemVariant } from './types.js';

	let {
		attributes,
		href,
		variant = 'default',
		inset = false,
		mark,
		class: className,
		children
	}: {
		/** Not checked here: the components that use this check them for their own element. */
		attributes: object;
		href?: string | undefined;
		variant?: MenuItemVariant | undefined;
		inset?: boolean | undefined;
		/** Drawn in the space that `inset` leaves. */
		mark?: Snippet | undefined;
		class?: ClassValue | null | undefined;
		children: Snippet;
	} = $props();
</script>

<svelte:element
	this={href === undefined ? 'div' : 'a'}
	{...attributes}
	{href}
	data-variant={variant}
	data-inset={inset ? '' : undefined}
	class={['item', className]}
>
	{#if mark}<span class="mark">{@render mark()}</span>{/if}
	{@render children()}
</svelte:element>

<style>
	.item {
		position: relative;
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		border-radius: var(--ui-radius-sm);
		color: inherit;
		text-decoration: none;
		cursor: default;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
		outline: none;
	}
	.item[data-inset] {
		padding-inline-start: calc(var(--ui-space) * 8);
	}
	.item[data-highlighted] {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}
	.item[data-variant='destructive'] {
		color: var(--ui-destructive);
	}
	.item[data-variant='destructive'][data-highlighted] {
		background: color-mix(in oklab, var(--ui-destructive) 12%, transparent);
	}
	.item[data-disabled] {
		opacity: 0.5;
	}
	/* The background is gone in forced colours. */
	@media (forced-colors: active) {
		.item[data-highlighted] {
			outline: 2px solid Highlight;
			outline-offset: -2px;
		}
	}
	.mark {
		position: absolute;
		inset-inline-start: calc(var(--ui-space) * 2);
		display: flex;
	}
</style>
