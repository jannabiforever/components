<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Popover from '#lib/popover/index.js';
	import * as Toast from '#lib/toast/index.js';

	const toast = Toast.use();
	const lower = Dialog.use();
	const upper = Dialog.use();
	const onPage = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
	const inDialog = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
	let count = 0;
	let log = $state('');
	let last: Toast.ToastHandle | undefined;
	let saving = Promise.withResolvers<{ name: string }>();

	// Shown while the page loads, also on the server.
	toast.show({ title: 'Welcome' });

	const undo = (onclick = () => {}): Toast.ToastOptions => ({
		title: `Deleted ${++count}`,
		action: {
			label: 'Undo',
			onclick: () => {
				log += 'undo ';
				onclick();
			}
		},
		duration: 'forever'
	});
	function save() {
		saving = Promise.withResolvers();
		last = toast.promise(saving.promise, {
			loading: { title: 'Saving' },
			success: (file) => ({ title: `Saved ${file.name}` }),
			error: (reason) => ({ title: `Failed: ${reason}` })
		});
	}
</script>

{#snippet controls()}
	<button onclick={() => toast.show({ title: `Note ${++count}`, description: 'It goes by itself' })}>
		note
	</button>
	<button onclick={() => (last = toast.show(undo()))}>delete</button>
	<button onclick={() => toast.show(undo(() => void upper.open()))}>delete then ask</button>
	<button onclick={() => toast.show({ title: `Broken ${++count}`, kind: 'error' })}>fail</button>
	<button onclick={() => toast.show({ title: 'Long', duration: Infinity })}>infinite</button>
	<button onclick={() => last?.update({ title: 'Changed', kind: 'info' })}>update last</button>
	<button onclick={save}>save</button>
	<button onclick={() => saving.resolve({ name: 'a.txt' })}>resolve</button>
	<button onclick={() => saving.reject('offline')}>reject</button>
	<input aria-label="text" />
{/snippet}

{#snippet popover(of: Popover.PopoverHandle, name: string)}
	<button {@attach of.trigger}>{name}</button>
	<Popover.Content {of} aria-label={name} class="popover">
		{#snippet children()}
			<input aria-label="in {name}" />
			<button onclick={() => toast.show(undo())}>delete from {name}</button>
			<button onclick={() => toast.show(undo(() => void upper.open()))}>ask from {name}</button>
		{/snippet}
	</Popover.Content>
{/snippet}

<p id="log">{log}</p>
<div>{@render controls()}<button onclick={() => lower.open()}>open lower</button></div>
{@render popover(onPage, 'page popover')}
<Dialog.Content of={lower} aria-label="lower">
	{#snippet children()}
		{@render controls()}<button onclick={() => upper.open()}>open upper</button>
		{@render popover(inDialog, 'dialog popover')}
	{/snippet}
</Dialog.Content>
<Dialog.Content of={upper} aria-label="upper">
	{#snippet children()}<button>in upper</button>{/snippet}
</Dialog.Content>
