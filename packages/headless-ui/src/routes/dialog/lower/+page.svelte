<!-- The app closes the lower of two dialogs, as when a request for it finishes. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';

	const lower = Dialog.use<void, string>();
	const upper = Dialog.use<void, string>();
	let closed = $state<string[]>([]);

	async function open(name: string, dialog: typeof lower) {
		closed.push(`${name}:${await dialog.open()}`);
	}
</script>

<button onclick={() => open('lower', lower)}>open lower</button>
<output>{closed.join(' ')}</output>

<Dialog.Content of={lower}>
	<Dialog.Title>Lower</Dialog.Title>
	<button onclick={() => open('upper', upper)}>open upper</button>
</Dialog.Content>
<Dialog.Content of={upper}>
	<Dialog.Title>Upper</Dialog.Title>
	<button onclick={() => lower.settle('saved')}>finish lower</button>
</Dialog.Content>
