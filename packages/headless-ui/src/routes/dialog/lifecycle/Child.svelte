<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';

	let { log, content }: { log: (line: string) => void; content: boolean } = $props();
	const dialog = Dialog.use<string, boolean>();

	export const open = () =>
		dialog.open('hello').then(
			(result) => log(`result:${result}`),
			(error: Error) => log(`error:${error.message}`)
		);
</script>

{#if content}
	<Dialog.Content of={dialog}>
		{#snippet children(text, close)}
			<p>{text}</p>
			<button onclick={() => close(true)}>yes</button>
		{/snippet}
	</Dialog.Content>
{/if}
