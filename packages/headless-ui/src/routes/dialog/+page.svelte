<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import Place from './Place.svelte';
	import { setPlace } from './context.js';
	setPlace('from-page');
	const remove = Dialog.use<{ name: string }, boolean>();
	const about = Dialog.use();
	let log = $state<string[]>([]);
	async function ask() {
		const ok = await remove.open({ name: 'a.txt' });
		log.push(String(ok));
	}
	export function types() {
		// @ts-expect-error data is required
		remove.open();
		// @ts-expect-error wrong data
		remove.open({ name: 1 });
		// @ts-expect-error takes no data
		about.open(1);
		const r: Promise<boolean | undefined> = remove.open({ name: '' });
		return r;
	}
</script>

<button onclick={ask}>delete</button>
<a href="/dialog/lifecycle">lifecycle</a>
<p id="log">{log.join(',')}</p>

<Dialog.Content of={remove}>
	{#snippet children({ name }, close)}
		<p>{name.toUpperCase()}</p>
		<Place />
		<button onclick={() => close(true)}>yes</button>
		<button onclick={() => about.open()}>other</button>
	{/snippet}
</Dialog.Content>
<Dialog.Content of={about}>
	{#snippet children(_, close)}<p>About</p><button onclick={() => close()}>x</button>{/snippet}
</Dialog.Content>
