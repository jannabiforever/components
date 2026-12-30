<script lang="ts">
	import { page } from '$app/state';
	import { useMessageScroller, type MessageScrollerOptions } from '#lib/message-scroller/index.js';

	type Id = `m${number}`;
	type Message = { id: Id; anchor: boolean; height: number };

	// The tests choose the options in the address.
	const query = page.url.searchParams;
	const opening = query.get('open') as MessageScrollerOptions['defaultScrollPosition'] | null;
	const make = (n: number, height = 100): Message => ({ id: `m${n}`, anchor: n % 2 === 0, height });

	let autoScroll = $state(!query.has('still'));
	let hidden = $state(false);
	let messages = $state(
		query.has('empty') ? [] : Array.from({ length: 20 }, (_, i) => make(i, i === 19 ? 500 : 100))
	);
	const chat = useMessageScroller<Id>({
		label: 'Messages',
		get autoScroll() {
			return autoScroll;
		},
		defaultScrollPosition: opening ?? undefined
	});

	let first = 0;
	let next = 20;
	const last = () => messages[messages.length - 1];

	function send(replyHeight: number) {
		messages.push(make(next, 40), make(next + 1, replyHeight));
		next += 2;
	}
	function older() {
		messages.unshift(...Array.from({ length: 10 }, (_, i) => make(first - 10 + i)));
		first -= 10;
	}
	function grow(by: number) {
		const message = last();
		if (message) message.height += by;
	}
	function stream() {
		const timer = setInterval(() => grow(10), 16);
		setTimeout(() => clearInterval(timer), 2000);
	}
	function replaceAll() {
		messages = Array.from({ length: 20 }, (_, i) => make(1000 + i));
	}
</script>

<h1>Message scroller</h1>

<p>
	<button onclick={() => send(20)}>Send</button>
	<button onclick={() => send(900)}>Send with long reply</button>
	<button onclick={() => grow(50)}>Grow</button>
	<button onclick={() => grow(1000)}>Grow a lot</button>
	<button onclick={stream}>Stream</button>
	<button onclick={older}>Load older</button>
	<button onclick={() => messages.pop()}>Remove last</button>
	<button onclick={replaceAll}>Other conversation</button>
	<button onclick={() => chat.scrollToMessage('m6')}>To m6</button>
	<button onclick={() => chat.scrollToMessage('m6', { align: 'center' })}>To m6 center</button>
	<button onclick={() => chat.scrollToMessage('m6', { align: 'nearest' })}>To m6 nearest</button>
	<button onclick={() => chat.scrollToMessage('m19', { align: 'end', behavior: 'smooth' })}>
		To m19 end
	</button>
	<label><input type="checkbox" bind:checked={autoScroll} /> Auto scroll</label>
	<label><input type="checkbox" bind:checked={hidden} /> Hidden</label>
</p>
<button {...chat.startButton}>First</button>
<button {...chat.endButton}>Latest</button>
<output>
	{chat.following ? 'following' : 'free'} turn:{chat.currentAnchorId} in view:{chat.visibleMessageIds.join()}
</output>

<div {...chat.viewport} class="viewport" hidden={hidden || undefined}>
	<div {...chat.content}>
		{#each messages as { id, anchor, height } (id)}
			<div {...chat.item(id, { anchor })} class="item" style:height="{height}px">
				{id}
				{#if id === 'm19'}
					<div class="inner" data-testid="inner"><div>Scrolls by itself</div></div>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.viewport {
		width: 300px;
		height: 400px;
		overflow-y: auto;
		border: 1px solid;
	}
	.inner {
		height: 100px;
		overflow-y: auto;
		position: absolute;
		inset: auto 0 0;
	}
	.inner > div {
		height: 1000px;
	}
	.item {
		position: relative;
		box-sizing: border-box;
		border-top: 1px solid;
	}
</style>
