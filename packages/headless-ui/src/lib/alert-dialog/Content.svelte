<script lang="ts" generics="Data">
	import type { Snippet } from 'svelte';
	import DialogContent from '../dialog/Content.svelte';
	import { setAlertDialog, type AlertDialogHandle } from './alert-dialog.svelte.js';

	let {
		of,
		children
	}: {
		of: AlertDialogHandle<Data>;
		/** Must hold a Title, a Description and a Cancel. */
		children: Snippet<[data: Data]>;
	} = $props();

	const id = $props.id();
	const titleId = `${id}-title`;
	const descriptionId = `${id}-description`;
	setAlertDialog({ answer: (choice) => of.dialog.settle(choice), titleId, descriptionId });

	const shell = $derived(of.dialog.current?.shell);
	$effect(() => {
		if (!shell) return;
		shell.setAttribute('role', 'alertdialog');
		shell.setAttribute('aria-labelledby', titleId);
		shell.setAttribute('aria-describedby', descriptionId);
		// Types cannot see what a snippet renders. A screen reader reads these two when it opens.
		for (const [part, partId] of [
			['Title', titleId],
			['Description', descriptionId]
		] as const) {
			if (!document.getElementById(partId)) {
				throw new Error(`This alert dialog has no AlertDialog.${part}`);
			}
		}
	});
</script>

<DialogContent of={of.dialog} {children} />
