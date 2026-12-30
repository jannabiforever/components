<script lang="ts">
	import { Button } from '#lib/button/index.js';
	import {
		useMessageScroller,
		MessageScrollerButton,
		MessageScrollerContent,
		MessageScrollerFrame,
		MessageScrollerItem,
		MessageScrollerViewport
	} from '#lib/message-scroller/index.js';

	type Id = `m${number}`;
	type Message = { id: Id; from: 'user' | 'assistant'; text: string };

	const questions = [
		'How do I keep a chat scrolled to the bottom?',
		'And when I scroll up to read?',
		'What about older messages?'
	];
	const answer =
		'Follow the end only while the reader is there. As soon as they scroll up, leave them alone, even if the reply is still coming in. ' +
		'When they come back down, start following again. Older messages load above without moving what is on the screen.';

	const make = (n: number): Message => {
		const user = n % 2 === 0;
		const question = questions[Math.abs(n / 2) % questions.length] ?? '';
		return { id: `m${n}`, from: user ? 'user' : 'assistant', text: user ? question : answer };
	};

	let messages = $state(Array.from({ length: 12 }, (_, n) => make(n)));
	let first = 0;
	let next = 12;
	let streaming = $state(false);

	const chat = useMessageScroller<Id>({
		label: 'Messages',
		autoScroll: true,
		defaultScrollPosition: 'last-anchor'
	});

	function older() {
		messages.unshift(...Array.from({ length: 6 }, (_, i) => make(first - 6 + i)));
		first -= 6;
	}

	function send() {
		messages.push(make(next), { ...make(next + 1), text: '' });
		next += 2;
		const reply = messages[messages.length - 1];
		const words = Array(6).fill(answer).join('\n\n').split(/(?<=\s)/);
		streaming = true;
		const timer = setInterval(() => {
			const word = words.shift();
			if (reply && word !== undefined) reply.text += word;
			else {
				clearInterval(timer);
				streaming = false;
			}
		}, 20);
	}
</script>

<h1>Message scroller</h1>

<div class="row">
	<Button size="sm" onpress={send} disabled={streaming}>Send</Button>
	<Button size="sm" variant="outline" onpress={older}>Load older</Button>
</div>

<div class="card">
	<MessageScrollerFrame>
		<MessageScrollerViewport of={chat}>
			<MessageScrollerContent of={chat} aria-busy={streaming}>
				{#each messages as { id, from, text } (id)}
					<MessageScrollerItem of={chat} messageId={id} anchor={from === 'user'}>
						<div class="message" data-from={from}>{text}</div>
					</MessageScrollerItem>
				{/each}
			</MessageScrollerContent>
		</MessageScrollerViewport>
		<MessageScrollerButton of={chat} label="Scroll to the latest message" />
	</MessageScrollerFrame>
</div>

<style>
	.row {
		display: flex;
		gap: calc(var(--ui-space) * 2);
		margin-bottom: calc(var(--ui-space) * 4);
	}
	.card {
		max-width: 28rem;
		height: 28rem;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-xl);
		overflow: hidden;
		background: var(--ui-card);
		color: var(--ui-card-foreground);
	}
	.message {
		width: fit-content;
		max-width: 85%;
		font-size: var(--ui-text-sm);
		line-height: 1.6;
		white-space: pre-wrap;
	}
	.message[data-from='user'] {
		margin-inline-start: auto;
		padding: calc(var(--ui-space) * 2) calc(var(--ui-space) * 3);
		border-radius: var(--ui-radius-xl);
		background: var(--ui-muted);
	}
</style>
