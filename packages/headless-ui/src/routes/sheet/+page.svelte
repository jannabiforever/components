<!-- For `tests/sheet.spec.ts`. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Sheet from '#lib/sheet/index.js';

	const file = Dialog.use<string, string>();
	const nested = Dialog.use();
	let outside = $state<Sheet.CloseOrStay>('close');
	let log = $state<string[]>([]);
</script>

<button onclick={async () => log.push(String(await file.open('a.txt')))}>open</button>
<p id="log">{log.join(',')}</p>

<Sheet.Content of={file} side="right" outsideClick={outside} class="sheet">
	{#snippet children(name, close)}
		<Dialog.Title>{name}</Dialog.Title>
		<p>Some text to select.</p>
		<button onclick={() => close('saved')}>save</button>
		<button onclick={() => (outside = 'stay')}>make it stay</button>
		<button onclick={() => nested.open()}>open nested</button>
	{/snippet}
</Sheet.Content>

<Sheet.Content of={nested} side="right" outsideClick="close" class="sheet">
	{#snippet children()}<Dialog.Title>nested</Dialog.Title>{/snippet}
</Sheet.Content>

<style>
	:global(.sheet) {
		width: 300px;
		margin-right: 0;
	}
</style>
