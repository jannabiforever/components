<script lang="ts">
	import type { AvatarGroupCountProps } from './types.js';

	let { children, class: className, ...rest }: AvatarGroupCountProps = $props();
</script>

<span {...rest} class={['avatar-group-count', className]}>{@render children()}</span>

<style>
	.avatar-group-count {
		position: relative;
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		/* Grows for a long count instead of cutting it off. */
		min-inline-size: var(--_avatar-size, 2rem);
		block-size: var(--_avatar-size, 2rem);
		padding-inline: 0.125rem;
		border-radius: calc(var(--_avatar-size, 2rem) / 2);
		background: var(--ui-muted);
		color: var(--ui-muted-foreground);
		font-size: var(--_avatar-text-size, var(--ui-text-sm));
		line-height: 1;
		white-space: nowrap;
	}

	.avatar-group-count > :global(svg) {
		inline-size: calc(var(--_avatar-size, 2rem) / 2);
		block-size: calc(var(--_avatar-size, 2rem) / 2);
	}
</style>
