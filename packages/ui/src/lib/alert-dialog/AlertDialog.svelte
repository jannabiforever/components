<script lang="ts" generics="Data">
	import * as Headless from '@jannabiforever/headless-ui/alert-dialog';
	import dialog from '../dialog/dialog.module.css';
	import styles from './alert-dialog.module.css';
	import type { AlertDialogProps, AlertDialogText } from './types.js';

	let {
		of,
		title,
		description,
		cancel,
		action,
		actionVariant = 'default',
		actionDisabled = false,
		media,
		children: extra,
		size = 'default'
	}: AlertDialogProps<Data> = $props();
</script>

{#snippet text(content: AlertDialogText<Data>, data: Data)}
	{#if typeof content === 'string'}{content}{:else}{@render content(data)}{/if}
{/snippet}

<Headless.Content {of} class={[dialog.dialog, styles.alert]} data-size={size}>
	{#snippet children(data)}
		<div class={styles.header}>
			{#if media}<div class={styles.media}>{@render media(data)}</div>{/if}
			<div class={styles.words}>
				<Headless.Title class={dialog.title}>{@render text(title, data)}</Headless.Title>
				<Headless.Description class={dialog.description}>
					{@render text(description, data)}
				</Headless.Description>
			</div>
		</div>
		{#if extra}<div class={styles.extra}>{@render extra(data)}</div>{/if}
		<div class={[dialog.footer, styles.footer]}>
			<Headless.Cancel class={styles.button} data-variant="outline">
				{@render text(cancel, data)}
			</Headless.Cancel>
			<Headless.Action
				class={styles.button}
				data-variant={actionVariant}
				disabled={actionDisabled}
			>
				{@render text(action, data)}
			</Headless.Action>
		</div>
	{/snippet}
</Headless.Content>
