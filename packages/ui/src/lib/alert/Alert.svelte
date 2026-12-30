<script lang="ts">
	import type { AlertAnnounce, AlertProps } from './types.js';

	const roles = {
		assertive: 'alert',
		polite: 'status',
		off: undefined
	} as const satisfies Record<AlertAnnounce, 'alert' | 'status' | undefined>;

	let {
		announce,
		variant = 'default',
		icon,
		action,
		children,
		class: className,
		...rest
	}: AlertProps = $props();
</script>

<div {...rest} class={['alert', className]} data-variant={variant}>
	{#if icon}
		<div class="icon" aria-hidden="true">{@render icon()}</div>
	{/if}
	<!-- The live region holds only the text, so a button in `action` is not read out with it. -->
	<div class="text" role={roles[announce]}>{@render children()}</div>
	{#if action}
		<div class="action">{@render action()}</div>
	{/if}
</div>

<style>
	.alert {
		--_description: var(--ui-muted-foreground);
		display: flex;
		align-items: flex-start;
		gap: calc(var(--ui-space) * 2);
		box-sizing: border-box;
		inline-size: 100%;
		padding: calc(var(--ui-space) * 2) calc(var(--ui-space) * 2.5);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-card);
		color: var(--ui-card-foreground);
		font-size: var(--ui-text-sm);
		line-height: calc(var(--ui-space) * 5);
		text-align: start;
	}

	.alert[data-variant='destructive'] {
		--_description: currentColor;
		color: var(--ui-destructive);
	}

	.icon {
		display: flex;
		flex: none;
		align-items: center;
		block-size: 1lh;
	}

	.icon > :global(svg) {
		inline-size: calc(var(--ui-space) * 4);
		block-size: calc(var(--ui-space) * 4);
	}

	.text {
		display: grid;
		flex: 1;
		gap: calc(var(--ui-space) / 2);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.action {
		flex: none;
	}
</style>
