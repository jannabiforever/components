<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Toast from '#lib/toast/index.js';

	const toast = Toast.use();
	const dialog = Dialog.use();
	const kinds = ['default', 'success', 'info', 'warning', 'error'] as const;
	let files = $state(3);

	function remove() {
		files--;
		toast.show({
			title: 'File deleted',
			description: 'It stays in the bin for 30 days.',
			action: { label: 'Undo', onclick: () => files++ },
			duration: 'forever'
		});
	}
	function save(works: boolean) {
		const saving = new Promise<{ name: string }>((resolve, reject) =>
			setTimeout(() => (works ? resolve({ name: 'notes.txt' }) : reject(new Error('offline'))), 1500)
		);
		toast.promise(saving, {
			loading: { title: 'Saving' },
			success: (file) => ({ title: `Saved ${file.name}` }),
			error: () => ({
				title: 'Not saved',
				description: 'There is no connection.',
				action: { label: 'Try again', onclick: () => save(true) },
				duration: 'forever'
			})
		});
	}
</script>

{#snippet controls()}
	<p>
		{#each kinds as kind (kind)}
			<button onclick={() => toast.show({ kind, title: `A toast of the ${kind} kind` })}>{kind}</button>
		{/each}
	</p>
	<p>
		<button onclick={remove}>Delete a file</button>
		<button onclick={() => save(true)}>Save</button>
		<button onclick={() => save(false)}>Save offline</button>
	</p>
{/snippet}

<p>Files: <output>{files}</output></p>
{@render controls()}
<button onclick={() => dialog.open()}>Open dialog</button>

<Dialog.Content of={dialog} closeLabel="Close dialog">
	{#snippet children()}
		<Dialog.Title>Toasts stay usable</Dialog.Title>
		<Dialog.Description>They are above this dialog, and closing one leaves it open.</Dialog.Description>
		{@render controls()}
	{/snippet}
</Dialog.Content>
