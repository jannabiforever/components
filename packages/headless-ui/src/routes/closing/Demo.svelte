<script lang="ts">
	import { page } from '$app/state';
	import * as AlertDialog from '#lib/alert-dialog/index.js';
	import * as Dialog from '#lib/dialog/index.js';
	import * as Drawer from '#lib/drawer/index.js';
	import * as Popover from '#lib/popover/index.js';
	import * as Sheet from '#lib/sheet/index.js';
	import type { Overlay } from '#lib/layers/close-rules.js';
	import type { Closing } from './closing.js';

	let { choice }: { choice: 'close' | 'stay' } = $props();

	const log: string[] = [];
	const onclose = (closing: Dialog.DialogClosing<string>) =>
		log.push(closing.cause === 'app:result' ? `${closing.cause} ${closing.result}` : closing.cause);

	const dialog = Dialog.use<void, string>({ onclose });
	const sheet = Dialog.use<void, string>({ onclose });
	const drawer = Dialog.use<void, string>({ onclose });
	const alert = AlertDialog.use();
	// svelte-ignore state_referenced_locally the page is loaded again for the other choice
	const popover = Popover.use({
		outsideClick: choice,
		focusOnOpen: 'stay',
		onclose: (cause) => log.push(cause)
	});
	/** Under the one that is tried. */
	const below = Popover.use({ outsideClick: 'stay', focusOnOpen: 'move' });
	/** Opened from the page, or over the one that is tried. */
	const other = Dialog.use();

	/** A popover opened from a dialog has to be in it. */
	const inDialog = $derived(page.url.searchParams.has('in-dialog'));
	let mounted = $state(true);
	const answer = async () => log.push(`answer ${await alert.open()}`);

	const handles = {
		Dialog: { open: () => void dialog.open(), close: dialog.dismiss },
		AlertDialog: { open: () => void answer(), close: () => alert.dialog.dismiss() },
		Sheet: { open: () => void sheet.open(), close: sheet.dismiss },
		Drawer: { open: () => void drawer.open(), close: drawer.dismiss },
		Popover: { open: popover.open, close: popover.close }
	} satisfies Record<Overlay, unknown>;

	$effect(() => {
		window.closing = {
			open: (overlay) => handles[overlay].open(),
			close: (overlay) => handles[overlay].close(),
			openBelow: below.open,
			closeBelow: below.close,
			openOther: () => void other.open(),
			unmount: () => (mounted = false),
			log: () => [...log]
		} satisfies Closing;
	});
</script>

<button {@attach popover.trigger}>trigger</button>

{#if mounted}
	<Dialog.Content of={dialog} aria-label="tried">
		{#snippet children(_, close)}
			<Dialog.Close>close button</Dialog.Close>
			<button onclick={() => close('saved')}>result</button>
		{/snippet}
	</Dialog.Content>
	<Sheet.Content of={sheet} side="right" outsideClick={choice} aria-label="tried" class="sheet">
		{#snippet children(_, close)}
			<Dialog.Close>close button</Dialog.Close>
			<button onclick={() => close('saved')}>result</button>
		{/snippet}
	</Sheet.Content>
	<Drawer.Content
		of={drawer}
		side="bottom"
		swipe={choice}
		outsideClick={choice}
		aria-label="tried"
		class="drawer"
	>
		{#snippet children(_, close)}
			<Drawer.Handle label="handle" />
			<Dialog.Close>close button</Dialog.Close>
			<button onclick={() => close('saved')}>result</button>
		{/snippet}
	</Drawer.Content>
	<AlertDialog.Content of={alert} aria-label="tried">
		<AlertDialog.Title>Title</AlertDialog.Title>
		<AlertDialog.Description>Description</AlertDialog.Description>
		<Dialog.Close>close button</Dialog.Close>
		<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
		<AlertDialog.Action>result</AlertDialog.Action>
	</AlertDialog.Content>
	{#if !inDialog}{@render popoverContent()}{/if}
{/if}

<Popover.Content of={below} side="bottom" align="start" aria-label="below">below</Popover.Content>
<Dialog.Content of={other} aria-label="other">
	<button>other</button>
	{#if inDialog}{@render popoverContent()}{/if}
</Dialog.Content>

{#snippet popoverContent()}
	<Popover.Content of={popover} side="bottom" align="start" aria-label="tried">
		<button>inside</button>
	</Popover.Content>
{/snippet}

<style>
	:global(.sheet) {
		width: 300px;
		margin-right: 0;
	}
	:global(.drawer) {
		height: 300px;
		margin-bottom: 0;
	}
	:global([data-drawer-handle]) {
		display: block;
		width: 100px;
		height: 30px;
	}
</style>
