<script lang="ts" generics="Data">
	import type { Snippet } from 'svelte';
	import DialogContent from '../dialog/Content.svelte';
	import type { DialogAttributes } from '../dialog/dialog.svelte.js';
	import { setAnswer, type AlertDialogHandle } from './alert-dialog.svelte.js';

	let {
		of,
		children,
		...attributes
	}: Omit<DialogAttributes, 'role'> & {
		of: AlertDialogHandle<Data>;
		/** Must hold a Title, a Description and a Cancel. */
		children: Snippet<[data: Data]>;
	} = $props();

	setAnswer((choice) => of.dialog.settle(choice));

	// Types cannot see what a snippet renders. A screen reader reads these two when it opens.
	$effect(() => {
		if (!of.dialog.current) return;
		if (!of.dialog.labelledby && !attributes['aria-label'] && !attributes['aria-labelledby']) {
			throw new Error('This alert dialog has no AlertDialog.Title');
		}
		if (!of.dialog.describedby && !attributes['aria-describedby']) {
			throw new Error('This alert dialog has no AlertDialog.Description');
		}
	});
</script>

<DialogContent {...attributes} of={of.dialog} role="alertdialog" {children} />
