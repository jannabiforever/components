<script lang="ts">
	import { namedImage } from '@jannabiforever/headless-ui/avatar';
	import type { AvatarBadgeProps } from './types.js';

	let { label, children, class: className, ...rest }: AvatarBadgeProps = $props();
</script>

<span {...rest} {...namedImage(label)} class={['avatar-badge', className]}>
	{@render children?.()}
</span>

<style>
	/* In :where(), so that a class can change the colours. */
	:where(.avatar-badge) {
		background: var(--ui-primary);
		color: var(--ui-primary-foreground);
	}

	.avatar-badge {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		inline-size: var(--_avatar-badge-size, 0.625rem);
		block-size: var(--_avatar-badge-size, 0.625rem);
		border-radius: var(--ui-radius-full);
		box-shadow: 0 0 0 2px var(--ui-background);
		container-type: size;
	}

	.avatar-badge > :global(svg) {
		inline-size: 0.5rem;
		block-size: 0.5rem;
	}

	@container (inline-size <= 0.5rem) {
		.avatar-badge > :global(svg) {
			display: none;
		}
	}
</style>
