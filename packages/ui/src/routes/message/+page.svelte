<script lang="ts">
	import { Bubble, BubbleContent, BubbleGroup } from '#lib/bubble/index.js';
	import { Message, MessageGroup, type MessageAlign } from '#lib/message/index.js';
	import { VisuallyHidden } from '#lib/visually-hidden/index.js';

	let align = $state<MessageAlign>('end');
	let copied = $state(false);
</script>

{#snippet mina()}<span class="face" aria-hidden="true">M</span>{/snippet}
{#snippet jungin()}<span class="face" aria-hidden="true">J</span>{/snippet}

<svelte:head><title>Message</title></svelte:head>

<div class="page">
	<h1>Message</h1>

	<section data-testid="conversation">
		<h2>Conversation</h2>
		<Message avatar={mina}>
			{#snippet header()}Mina{/snippet}
			<Bubble variant="secondary"><BubbleContent>Is the release out?</BubbleContent></Bubble>
			{#snippet footer()}10:02{/snippet}
		</Message>
		<Message align="end" avatar={jungin}>
			{#snippet header()}<VisuallyHidden>Jungin</VisuallyHidden>{/snippet}
			<Bubble><BubbleContent>Yes, it went out this morning. The notes are on the site.</BubbleContent></Bubble>
			{#snippet footer()}Read 10:04{/snippet}
		</Message>
	</section>

	<section data-testid="group">
		<h2>Group</h2>
		<button onclick={() => (align = align === 'end' ? 'start' : 'end')}>Switch side</button>
		<MessageGroup {align}>
			<Message><Bubble><BubbleContent>First thing.</BubbleContent></Bubble></Message>
			<Message>
				<BubbleGroup>
					<Bubble><BubbleContent>Two bubbles in one message.</BubbleContent></Bubble>
					<Bubble>
						<BubbleContent>
							A longer one, which wraps at eighty percent of the message instead of filling the row.
						</BubbleContent>
					</Bubble>
				</BubbleGroup>
			</Message>
			<Message avatar={jungin}>
				<Bubble><BubbleContent>Last thing.</BubbleContent></Bubble>
				{#snippet footer()}Delivered{/snippet}
			</Message>
		</MessageGroup>
	</section>

	<section data-testid="actions">
		<h2>Assistant text with actions</h2>
		<Message>
			{#snippet header()}Assistant{/snippet}
			<Bubble variant="ghost">
				<BubbleContent>The build failed because the lockfile is out of date.</BubbleContent>
			</Bubble>
			{#snippet footer()}
				<button onclick={() => (copied = true)}>{copied ? 'Copied' : 'Copy'}</button>
				<button>Retry</button>
			{/snippet}
		</Message>
	</section>
</div>

<style>
	.page {
		max-width: 32rem;
		margin: 0 auto;
		padding-bottom: calc(var(--ui-space) * 8);
	}

	h2 {
		margin: calc(var(--ui-space) * 6) 0 0;
		font-size: var(--ui-text-md);
	}

	section {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 4);
	}

	.face {
		display: grid;
		place-items: center;
		width: calc(var(--ui-space) * 8);
		height: calc(var(--ui-space) * 8);
		border-radius: var(--ui-radius-full);
		background: var(--ui-muted);
		color: var(--ui-muted-foreground);
	}

	button {
		align-self: flex-start;
		padding: var(--ui-space) calc(var(--ui-space) * 2);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-sm);
		background: none;
		color: inherit;
		font: inherit;
	}
</style>
