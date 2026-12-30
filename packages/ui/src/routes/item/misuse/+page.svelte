<script lang="ts">
	import { Item, ItemActions, ItemGroup, ItemLink, ItemSeparator } from '#lib/item/index.js';
</script>

<h1>Item misuse</h1>
<svelte:boundary>
	<ItemLink href="#link"><ItemActions>Edit</ItemActions></ItemLink>
	{#snippet failed()}<p>Rejected</p>{/snippet}
</svelte:boundary>
<svelte:boundary>
	<ItemGroup><Item><ItemSeparator /></Item></ItemGroup>
	{#snippet failed()}<p>Rejected</p>{/snippet}
</svelte:boundary>
