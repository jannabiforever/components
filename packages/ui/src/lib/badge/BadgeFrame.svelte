<script lang="ts">
	import type { BadgeFrameProps } from './types.js';

	let { tag, variant = 'default', children, class: className, ...rest }: BadgeFrameProps = $props();
</script>

<svelte:element this={tag} {...rest} data-variant={variant} class={['badge', className]}>
	{@render children()}
</svelte:element>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ui-space);
		box-sizing: border-box;
		width: fit-content;
		flex-shrink: 0;
		padding: calc(var(--ui-space) * 0.5) calc(var(--ui-space) * 2);
		/* Always there, so variants share one size and forced colours show an edge. */
		border: 1px solid transparent;
		border-radius: var(--ui-radius-full);
		font-size: var(--ui-text-xs);
		font-weight: 500;
		line-height: 1rem;
		white-space: nowrap;
		text-decoration: none;
		transition:
			background-color var(--ui-duration) var(--ui-ease),
			color var(--ui-duration) var(--ui-ease);
	}

	.badge[data-variant='default'] {
		background-color: var(--ui-primary);
		color: var(--ui-primary-foreground);
	}
	.badge[data-variant='secondary'] {
		background-color: var(--ui-secondary);
		color: var(--ui-secondary-foreground);
	}
	.badge[data-variant='destructive'] {
		background-color: var(--ui-destructive);
		color: var(--ui-destructive-foreground);
	}
	.badge[data-variant='outline'] {
		border-color: var(--ui-border);
		color: var(--ui-foreground);
	}
	.badge[data-variant='ghost'] {
		color: var(--ui-foreground);
	}
	.badge[data-variant='link'] {
		color: var(--ui-primary);
		text-underline-offset: 4px;
	}

	/* Only a link reacts to the pointer and to focus. */
	a:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		a[data-variant='default']:hover {
			background-color: color-mix(in oklab, var(--ui-primary) 90%, transparent);
		}
		/* Towards the foreground, because fading this pale colour hardly shows. */
		a[data-variant='secondary']:hover {
			background-color: color-mix(in oklab, var(--ui-secondary) 92%, var(--ui-foreground));
		}
		/* Towards the foreground, because fading it would lower the contrast. */
		a[data-variant='destructive']:hover {
			background-color: color-mix(in oklab, var(--ui-destructive) 85%, var(--ui-foreground));
		}
		a[data-variant='outline']:hover,
		a[data-variant='ghost']:hover {
			background-color: var(--ui-accent);
			color: var(--ui-accent-foreground);
		}
		a[data-variant='link']:hover {
			text-decoration: underline;
		}
	}
</style>
