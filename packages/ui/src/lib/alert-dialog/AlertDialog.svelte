<script lang="ts" generics="Data">
	import * as Headless from '@jannabiforever/headless-ui/alert-dialog';
	import type { AlertDialogProps, AlertDialogText } from './types.js';

	let {
		of,
		title,
		description,
		cancel,
		action,
		actionVariant = 'primary',
		actionDisabled = false,
		media,
		children: extra,
		size = 'medium'
	}: AlertDialogProps<Data> = $props();
</script>

{#snippet text(content: AlertDialogText<Data>, data: Data)}
	{#if typeof content === 'string'}{content}{:else}{@render content(data)}{/if}
{/snippet}

<Headless.Content {of} class="ui-alert-dialog">
	{#snippet children(data)}
		<div class="alert-dialog" data-size={size}>
			<div class="header">
				{#if media}<div class="media">{@render media(data)}</div>{/if}
				<div class="words">
					<Headless.Title>{@render text(title, data)}</Headless.Title>
					<Headless.Description>{@render text(description, data)}</Headless.Description>
				</div>
			</div>
			{@render extra?.(data)}
			<div class="footer">
				<Headless.Cancel data-variant="outline">{@render text(cancel, data)}</Headless.Cancel>
				<Headless.Action data-variant={actionVariant} disabled={actionDisabled}>
					{@render text(action, data)}
				</Headless.Action>
			</div>
		</div>
	{/snippet}
</Headless.Content>

<style>
	/* The dialog element is rendered under the provider, out of reach of scoped styles. */
	:global(.ui-alert-dialog) {
		width: 100%;
		max-width: none;
		padding: calc(var(--ui-space) * 4);
		border: 0;
		background: none;
		box-sizing: border-box;
	}
	:global(.ui-alert-dialog::backdrop) {
		background: var(--ui-overlay);
		animation: fade var(--ui-duration) var(--ui-ease);
	}
	.alert-dialog {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		box-sizing: border-box;
		max-width: 32rem;
		margin: auto;
		padding: calc(var(--ui-space) * 6);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-popover);
		color: var(--ui-popover-foreground);
		box-shadow: var(--ui-shadow-lg);
		overflow-wrap: anywhere;
		animation: enter var(--ui-duration) var(--ui-ease);
	}
	.alert-dialog[data-size='small'] {
		max-width: 20rem;
	}
	.header {
		display: flex;
		align-items: start;
		gap: calc(var(--ui-space) * 4);
	}
	.words {
		display: grid;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
	}
	.words :global(h2) {
		margin: 0;
		font-size: var(--ui-text-lg);
		font-weight: 600;
		line-height: 1.4;
	}
	.words :global(p) {
		margin: 0;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
	}
	.media {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: calc(var(--ui-space) * 12);
		height: calc(var(--ui-space) * 12);
		border-radius: var(--ui-radius-md);
		background: var(--ui-muted);
		font-size: var(--ui-text-xl);
		overflow: hidden;
	}
	.footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: calc(var(--ui-space) * 2);
	}
	[data-size='small'] .header {
		flex-direction: column;
		align-items: center;
		text-align: center;
	}
	[data-size='small'] .footer {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.footer :global(button) {
		min-height: var(--ui-control-md);
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 4);
		border: 1px solid transparent;
		border-radius: var(--ui-radius-md);
		font: inherit;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		transition: background-color var(--ui-duration) var(--ui-ease);
	}
	.footer :global(button:focus-visible) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.footer :global(button:disabled) {
		opacity: 0.5;
	}
	.footer :global([data-variant='outline']) {
		border-color: var(--ui-input);
		background: var(--ui-background);
		color: var(--ui-foreground);
	}
	.footer :global([data-variant='outline']:hover) {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}
	.footer :global([data-variant='primary']) {
		background: var(--ui-primary);
		color: var(--ui-primary-foreground);
	}
	.footer :global([data-variant='primary']:hover:enabled) {
		background: color-mix(in oklab, var(--ui-primary) 90%, transparent);
	}
	.footer :global([data-variant='destructive']) {
		background: var(--ui-destructive);
		color: var(--ui-destructive-foreground);
	}
	.footer :global([data-variant='destructive']:hover:enabled) {
		background: color-mix(in oklab, var(--ui-destructive) 90%, transparent);
	}

	@keyframes enter {
		from {
			opacity: 0;
			scale: 0.95;
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
</style>
