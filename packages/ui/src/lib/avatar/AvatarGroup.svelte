<script lang="ts">
	import { avatarSizes, type AvatarGroupProps } from './types.js';

	let {
		label,
		size = 'default',
		children,
		class: className,
		...rest
	}: AvatarGroupProps = $props();
	const sizes = $derived(avatarSizes[size]);
</script>

<div
	{...rest}
	role="group"
	aria-label={label}
	class={['avatar-group', className]}
	style:--_avatar-size={sizes.avatar}
	style:--_avatar-group-size={sizes.avatar}
	style:--_avatar-badge-size={sizes.badge}
	style:--_avatar-text-size={sizes.text}
>
	{@render children()}
</div>

<style>
	.avatar-group {
		display: flex;
	}

	.avatar-group > :global(*) {
		box-shadow: 0 0 0 2px var(--ui-background);
	}

	.avatar-group > :global(* + *) {
		/* In proportion, so that initials stay readable in a small group. */
		margin-inline-start: calc(var(--_avatar-group-size) * -0.2);
	}
</style>
