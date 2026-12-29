<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import Child from './Child.svelte';

	const escape = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	} as const;
	let child = $state(true);
	let content = $state(true);
	let nested = $state(false);
	let lines = $state<string[]>([]);
	let instance = $state.raw<Child>();
	const log = (line: string) => lines.push(line);

	/** Kept after the child is gone, like a request that finishes late. */
	let lateOpen: (() => Promise<unknown>) | undefined;
	function removeChild() {
		lateOpen = instance?.open;
		child = false;
	}
	/** The page is inert while a dialog is open, so these run on a timer. */
	const later = (run: () => void) => setTimeout(run, 100);
</script>

<button onclick={() => instance?.open()}>open</button>
<button onclick={() => (instance?.open(), later(removeChild))}>open then remove owner</button>
<button onclick={() => (instance?.open(), later(() => (content = false)))}>
	open then remove content
</button>
<button onclick={() => lateOpen?.()}>open late</button>
<button onclick={() => (nested = true)}>nest</button>
<pre>{lines.join('\n')}</pre>

{#if child}<Child bind:this={instance} {log} {content} />{/if}

<svelte:boundary onerror={(error) => log(`error:${(error as Error).message}`)}>
	{#if nested}<Dialog.Provider {escape}>nested</Dialog.Provider>{/if}
	{#snippet failed()}failed{/snippet}
</svelte:boundary>
