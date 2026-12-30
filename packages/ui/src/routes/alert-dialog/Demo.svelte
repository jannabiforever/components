<script lang="ts">
	import { AlertDialog, useAlertDialog, type AlertAnswer } from '#lib/alert-dialog/index.js';
	import { IconFrame } from '#lib/icon/index.js';

	const basic = useAlertDialog();
	const small = useAlertDialog();
	const remove = useAlertDialog<{ name: string }>();
	const typed = useAlertDialog<{ name: string }>();
	let typedName = $state('');
	let answer = $state<AlertAnswer>();

	async function askTyped() {
		typedName = '';
		answer = await typed.open({ name: 'a.txt' });
	}
</script>

<button onclick={async () => (answer = await basic.open())}>Basic</button>
<button onclick={async () => (answer = await small.open())}>Small</button>
<button onclick={async () => (answer = await remove.open({ name: 'a.txt' }))}>Destructive</button>
<button onclick={askTyped}>Type to confirm</button>
<p>Answer: <output>{answer}</output></p>

{#snippet trash()}
	<IconFrame><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></IconFrame>
{/snippet}

<AlertDialog
	of={basic}
	title="Publish this page?"
	description="Anyone with the link will be able to read it."
	cancel="Cancel"
	action="Publish"
/>
<AlertDialog
	of={small}
	size="small"
	media={trash}
	title="Empty the trash?"
	description="Everything in it is deleted for good."
	cancel="Cancel"
	action="Empty"
	actionVariant="destructive"
/>
<AlertDialog
	of={remove}
	media={trash}
	description="This cannot be undone."
	cancel="Keep it"
	action="Delete"
	actionVariant="destructive"
>
	{#snippet title({ name })}Delete <em>{name}</em>?{/snippet}
</AlertDialog>
<AlertDialog
	of={typed}
	title="Delete this file?"
	cancel="Keep it"
	action="Delete"
	actionVariant="destructive"
	actionDisabled={typedName !== 'a.txt'}
>
	{#snippet description({ name })}Type {name} to confirm.{/snippet}
	<!-- svelte-ignore a11y_autofocus -->
	<input aria-label="File name" autofocus bind:value={typedName} />
</AlertDialog>
