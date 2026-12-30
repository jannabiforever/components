<!-- Internal. The frame shared by BubbleContent, BubbleLink and BubbleButton. Bubble sets the --_bubble-* values. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	type Tag = 'div' | 'a' | 'button';
	type Props = { [T in Tag]: { tag: T; attributes: SvelteHTMLElements[T] } }[Tag] & {
		children: Snippet;
	};

	let { tag, attributes, children }: Props = $props();
</script>

<svelte:element this={tag} {...attributes} class={['surface', attributes.class]}>
	{@render children()}
</svelte:element>

<style>
	.surface {
		box-sizing: border-box;
		width: fit-content;
		max-width: 100%;
		min-width: 0;
		margin: 0;
		overflow: hidden;
		overflow-wrap: break-word;
		padding: var(--_bubble-padding);
		border: 1px solid var(--_bubble-border);
		border-radius: var(--_bubble-radius);
		background: var(--_bubble-background);
		color: var(--_bubble-foreground);
		font: inherit;
		font-size: var(--ui-text-sm);
		line-height: 1.625;
		text-align: start;
		text-decoration: none;
	}

	a.surface,
	button.surface {
		cursor: pointer;
		transition: background-color var(--ui-duration) var(--ui-ease);
	}

	a.surface:hover,
	button.surface:hover:enabled {
		background: var(--_bubble-background-hover);
	}

	a.surface:focus-visible,
	button.surface:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}

	button.surface:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}
</style>
