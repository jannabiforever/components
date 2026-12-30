<script lang="ts">
	import { getPlacement, setPlacement } from './context.js';
	import type { MessageProps } from './types.js';

	let {
		align,
		avatar,
		header,
		footer,
		class: className,
		children,
		...rest
	}: MessageProps = $props();

	const outer = getPlacement();
	const side = $derived((outer?.from === 'group' ? outer.align : align) ?? 'start');

	setPlacement({
		from: 'message',
		get align() {
			return side;
		}
	});
</script>

<div {...rest} class={['message', className]} data-message data-align={side}>
	{#if avatar}<div class="avatar">{@render avatar()}</div>{/if}
	{#if header}<div class="header">{@render header()}</div>{/if}
	<div class="body">{@render children()}</div>
	{#if footer}<div class="footer">{@render footer()}</div>{/if}
</div>

<style>
	/* Rows: header, body, footer. MessageGroup replaces the columns with its own. */
	.message {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		font-size: var(--ui-text-sm);
	}

	.message[data-align='end'] {
		grid-template-columns: minmax(0, 1fr) auto;
	}

	/* The gap is a margin, so that it goes away together with the avatar. */
	.avatar {
		grid-row: 1 / 3;
		grid-column: 1;
		align-self: end;
		margin-inline-end: calc(var(--ui-space) * 2);
	}

	.message[data-align='end'] > .avatar {
		grid-column: 2;
		margin-inline: calc(var(--ui-space) * 2) 0;
	}

	.header,
	.body,
	.footer {
		grid-column: 2;
		display: flex;
		min-width: 0;
	}

	.message[data-align='end'] > :is(.header, .body, .footer) {
		grid-column: 1;
	}

	.header,
	.footer {
		flex-wrap: wrap;
		align-items: center;
		gap: var(--ui-space);
		padding-inline: calc(var(--ui-space) * 3);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		overflow-wrap: anywhere;
	}

	.message[data-align='end'] > :is(.header, .footer) {
		justify-content: flex-end;
	}

	.header {
		grid-row: 1;
		margin-block-end: calc(var(--ui-space) * 1.5);
		font-weight: 500;
	}

	.body {
		grid-row: 2;
		flex-direction: column;
		align-items: flex-start;
		/* Keeps a bubble shorter than the avatar level with the avatar's bottom. */
		justify-content: flex-end;
		gap: calc(var(--ui-space) * 2);
	}

	.message[data-align='end'] > .body {
		align-items: flex-end;
	}

	.footer {
		grid-row: 3;
		margin-block-start: calc(var(--ui-space) * 1.5);
	}

	/* A ghost bubble has no padding for the header and footer to line up with. */
	.message:has(> .body > :global([data-variant='ghost'])) > :is(.header, .footer) {
		padding-inline: 0;
	}
</style>
