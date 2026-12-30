<script lang="ts">
	import { createAvatar } from '@jannabiforever/headless-ui/avatar';
	import { avatarSizes, type AvatarProps } from './types.js';

	let { src, alt, fallback, size, badge, class: className, ...rest }: AvatarProps = $props();

	const avatar = createAvatar(() => ({ src, alt }));
	// Without a size, the properties are inherited from the group.
	const sizes = $derived(size && avatarSizes[size]);
</script>

<span
	{...rest}
	class={['avatar', className]}
	data-load={avatar.load}
	style:--_avatar-size={sizes?.avatar}
	style:--_avatar-badge-size={sizes?.badge}
	style:--_avatar-text-size={sizes?.text}
>
	<!-- The badge stays outside, because a screen reader reads nothing inside an image. -->
	<span class="picture" {...avatar.rootProps}>
		{#if avatar.needsFallback}
			{#if typeof fallback === 'string'}{fallback}{:else}{@render fallback()}{/if}
		{/if}
		{#if avatar.image}
			{#key avatar.image.src}<img {...avatar.image} />{/key}
		{/if}
	</span>
	{@render badge?.()}
</span>

<style>
	.avatar {
		position: relative;
		display: inline-flex;
		flex: none;
		inline-size: var(--_avatar-size, 2rem);
		block-size: var(--_avatar-size, 2rem);
		border-radius: var(--ui-radius-full);
		vertical-align: middle;
	}

	.picture {
		position: relative;
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border-radius: inherit;
		background: var(--ui-muted);
		color: var(--ui-muted-foreground);
		font-size: var(--_avatar-text-size, var(--ui-text-sm));
		line-height: 1;
		white-space: nowrap;
		user-select: none;
	}

	.avatar[data-load='loaded'] > .picture {
		background: none;
	}

	/* Over the fallback, so that a server-rendered picture shows before the page's code runs. */
	img {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	.avatar[data-load='failed'] img {
		visibility: hidden;
	}
</style>
