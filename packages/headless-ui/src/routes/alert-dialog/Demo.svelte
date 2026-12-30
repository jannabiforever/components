<script lang="ts">
	import * as AlertDialog from '#lib/alert-dialog/index.js';
	import * as Dialog from '#lib/dialog/index.js';

	const remove = AlertDialog.use<{ name: string }>();
	const typed = AlertDialog.use<{ name: string }>();
	const unnamed = AlertDialog.use();
	const editor = Dialog.use();
	let typedName = $state('');
	let mounted = $state(true);
	const log = $state<AlertDialog.AlertAnswer[]>([]);

	const ask = async () => log.push(await remove.open({ name: 'a.txt' }));
	async function askTyped() {
		typedName = '';
		log.push(await typed.open({ name: 'a.txt' }));
	}
	function askThenUnmount() {
		void ask();
		setTimeout(() => (mounted = false), 100);
	}
</script>

<button onclick={ask}>delete</button>
<button onclick={askTyped}>delete by name</button>
<button onclick={askThenUnmount}>delete then unmount</button>
<button onclick={() => unnamed.open()}>no title</button>
<button onclick={() => editor.open()}>edit</button>
<p id="log">{log.join(',')}</p>

{#if mounted}
	<AlertDialog.Content of={remove}>
		{#snippet children({ name })}
			<AlertDialog.Title>Delete {name}?</AlertDialog.Title>
			<AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
			<AlertDialog.Action>Delete</AlertDialog.Action>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
		{/snippet}
	</AlertDialog.Content>
{/if}

<AlertDialog.Content of={typed}>
	{#snippet children({ name })}
		<AlertDialog.Title>Type {name} to delete it</AlertDialog.Title>
		<AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
		<!-- svelte-ignore a11y_autofocus -->
		<input aria-label="name" autofocus bind:value={typedName} />
		<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
		<AlertDialog.Action disabled={typedName !== name}>Delete</AlertDialog.Action>
	{/snippet}
</AlertDialog.Content>

<svelte:boundary>
	<AlertDialog.Content of={unnamed}>
		<AlertDialog.Description>There is no title.</AlertDialog.Description>
		<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
	</AlertDialog.Content>
	{#snippet failed()}<p>cannot show it</p>{/snippet}
</svelte:boundary>

<Dialog.Content of={editor}>
	<h2>editor</h2>
	<button onclick={ask}>delete from editor</button>
</Dialog.Content>
