<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';

	let { onclosed }: { onclosed: () => void } = $props();
	const dialog = Dialog.use<string>();
	let times = 0;
	const show = () => dialog.open(`opened ${++times}`).then(onclosed);
</script>

<button onclick={show}>open</button>
<Dialog.Content of={dialog} class="fades">
	{#snippet children(name)}<Dialog.Title>{name}</Dialog.Title>{/snippet}
</Dialog.Content>
