<!-- For `tests/dialog-exit.spec.ts`: a dialog whose look has an exit transition. -->
<script lang="ts">
	import Owner from './Owner.svelte';

	let mounted = $state(true);
	let log = $state('');
</script>

<button onclick={() => (mounted = false)}>remove owner</button>
<p id="log">{log}</p>
{#if mounted}<Owner onclosed={() => (log += 'closed ')} />{/if}

<style>
	:global(dialog.fades) {
		opacity: 0;
		transition:
			opacity 0.4s linear,
			display 0.4s allow-discrete,
			overlay 0.4s allow-discrete;
	}
	:global(dialog.fades[open]) {
		opacity: 1;
	}
</style>
