<!-- The same menu in a dialog. Opening it gives back the chosen command. -->
<script lang="ts" generics="Item extends CommandItem">
	import { DialogClose, DialogContent } from '../dialog/index.js';
	import { Icon } from '../icon/index.js';
	import CommandView from './CommandView.svelte';
	import styles from './command.module.css';
	import type { CommandDialogProps, CommandItem } from './types.js';

	let {
		of,
		closeLabel,
		label,
		onsearch,
		class: className,
		...rest
	}: CommandDialogProps<Item> = $props();

	let searched = '';
	function search(query: string) {
		searched = query;
		onsearch?.(query);
	}
	$effect(() => {
		if (!of.current) return;
		return () => {
			if (searched !== '') search('');
		};
	});
</script>

<DialogContent {of} aria-label={label} class={[styles.dialog, className]}>
	{#snippet children(_, close)}
		<CommandView {...rest} {label} onsearch={search} onchoose={close}>
			{#snippet end()}
				<DialogClose class={styles.close} aria-label={closeLabel}><Icon name="x" /></DialogClose>
			{/snippet}
		</CommandView>
	{/snippet}
</DialogContent>
