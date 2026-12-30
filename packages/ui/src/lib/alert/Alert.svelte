<script lang="ts">
	import { alertRoles, type AlertProps } from './alert.js';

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
	<div class="text" role={alertRoles[announce]}>{@render children()}</div>
	{#if action}
		<div class="action">{@render action()}</div>
	{/if}
</div>

<style>
	.alert {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		box-sizing: border-box;
		inline-size: 100%;
		padding: 0.5rem 0.625rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--card);
		color: var(--card-foreground);
		font-size: 0.875rem;
		line-height: 1.25rem;
		text-align: start;
	}

	.alert[data-variant='destructive'] {
		color: var(--destructive);
	}

	.icon {
		display: flex;
		flex: none;
		align-items: center;
		block-size: 1lh;
	}

	.icon > :global(svg) {
		inline-size: 1rem;
		block-size: 1rem;
	}

	.text {
		display: grid;
		flex: 1;
		gap: 0.125rem;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.action {
		flex: none;
	}
</style>
