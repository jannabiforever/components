<script lang="ts">
	import type { MarkerFrameProps } from './types.js';

	let { tag, variant = 'default', children, class: className, ...rest }: MarkerFrameProps = $props();
</script>

<svelte:element this={tag} {...rest} data-variant={variant} class={['marker', className]}>
	{@render children()}
</svelte:element>

<style>
	.marker {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		box-sizing: border-box;
		width: 100%;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		line-height: 1.25rem;
		text-align: start;
	}

	a,
	button {
		border-radius: var(--ui-radius-sm);
		transition: color var(--ui-duration) var(--ui-ease);
	}
	/* As wide as its text, so the empty space beside it does not react to a click. */
	a[data-variant='default'],
	button[data-variant='default'] {
		width: fit-content;
		max-width: 100%;
	}
	a {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	button {
		padding: 0;
		border: 0;
		background: none;
		font-family: inherit;
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		a:hover,
		button:hover:enabled {
			color: var(--ui-foreground);
		}
	}

	.marker[data-variant='border'] {
		padding-bottom: calc(var(--ui-space) * 2);
		border-bottom: 1px solid var(--ui-border);
		border-radius: 0;
	}

	.marker[data-variant='separator'] {
		text-align: center;
	}
	/* Borders, not backgrounds, so forced colours still show the lines. */
	.marker[data-variant='separator']::before,
	.marker[data-variant='separator']::after {
		content: '';
		flex: 1 0 calc(var(--ui-space) * 4);
		border-top: 1px solid var(--ui-border);
	}
</style>
