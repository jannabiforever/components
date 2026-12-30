<!-- One button for each kind of layer, with the same buttons inside that layer, and so on. -->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { LayerKind } from '#lib/layer-model.js';
	import type { Contract } from './contract.js';
	import { fixtures } from './fixtures.js';
	import Level from './Level.svelte';

	let { name, contract }: { name: string; contract: Contract } = $props();

	let element: HTMLElement;
	const layers: { [Kind in LayerKind]?: { open(settled: () => void): void; close(): void } } =
		$state({});
	const removed: { [Kind in LayerKind]?: boolean } = $state({});

	onMount(() => {
		const { levels } = contract;
		const level = {
			element,
			open: (kind: LayerKind, settled: () => void) => layers[kind]?.open(settled),
			close: (kind: LayerKind) => layers[kind]?.close(),
			async remove(kind: LayerKind) {
				removed[kind] = true;
				await tick();
				removed[kind] = false;
				await tick();
			}
		};
		levels.set(name, level);
		return () => {
			if (levels.get(name) === level) levels.delete(name);
		};
	});
</script>

<section data-level={name} bind:this={element}>
	{#each contract.kinds as kind (kind)}
		<button data-open={kind} onclick={() => contract.open(name, kind)}>{kind}</button>
	{/each}
</section>

{#each contract.kinds as kind (kind)}
	{const Fixture = $derived(fixtures[kind])}
	{#if Fixture && !removed[kind]}
		<Fixture bind:this={layers[kind]}><Level name="{name}/{kind}" {contract} /></Fixture>
	{/if}
{/each}
