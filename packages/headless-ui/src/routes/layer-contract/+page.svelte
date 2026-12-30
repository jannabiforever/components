<!-- For `tests/layer-contract.spec.ts`. To test a component here, see `fixtures.ts`. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Dialog from '#lib/dialog/index.js';
	import { browserEscapeRules, type EscapeRules, type LayerKind } from '#lib/layer-model.js';
	import { Contract } from './contract.js';
	import { fixtures } from './fixtures.js';
	import Level from './Level.svelte';

	let run = $state.raw<{ escape: EscapeRules }>({ escape: browserEscapeRules });
	const contract = new Contract(
		(Object.keys(fixtures) as LayerKind[]).filter((kind) => fixtures[kind]),
		(escape) => (run = { escape })
	);
	onMount(() => void Object.assign(window, { contract }));
</script>

{#key run}
	<Dialog.Provider escape={run.escape}>
		<!-- Leaves the corner empty, which is where the test clicks outside. -->
		<main style="margin: 200px"><Level name="page" {contract} /></main>
	</Dialog.Provider>
{/key}
