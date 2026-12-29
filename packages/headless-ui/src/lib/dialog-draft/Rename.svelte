<script lang="ts">
	import type { DialogProps } from './registry.js';
	import { dialogs } from './app.js';
	let { name, close }: { name: string } & DialogProps<{ name: string }> = $props();
	async function submit() {
		const ok = await dialogs.open('confirm', { title: 'sure?' });
		if (ok) close({ name });
	}
</script>
<button onclick={submit}>ok</button>
