<!-- Type tests for what a caller gets without writing any types. Never rendered. -->
<script lang="ts">
	import { Combobox, MultiCombobox, PopupCombobox } from './index.js';

	const options = [
		{ value: 'apple', label: 'Apple', emoji: '🍎' },
		{ value: 'banana', label: 'Banana', emoji: '🍌' }
	] as const;
	type Fruit = 'apple' | 'banana';

	let fruit = $state<Fruit>();
	let fruits = $state<readonly Fruit[]>([]);
	const groups = [
		{ label: 'Red', items: [{ value: 'apple', label: 'Apple' }] },
		{ label: 'Yellow', items: [{ value: 'banana', label: 'Banana' }] }
	] as const;
	let vegetable = $state<'carrot'>();
	const removeLabel = (label: string) => `Remove ${label}`;
</script>

<Combobox
	{options}
	empty="None"
	bind:value={fruit}
	matches={(item, query) => item.emoji === query}
	onvaluechange={(value) => value satisfies Fruit | undefined}
>
	{#snippet item(one)}{one.emoji satisfies string}{/snippet}
</Combobox>
<MultiCombobox
	{options}
	empty="None"
	{removeLabel}
	bind:value={fruits}
	onvaluechange={(value) => value satisfies Fruit[]}
/>
<PopupCombobox {options} empty="None" searchLabel="Search" bind:value={fruit} />
<Combobox
	options={[{ value: 1, label: 'One' }, { value: 2, label: 'Two' }]}
	empty="None"
	onvaluechange={(value) => value satisfies 1 | 2 | undefined}
/>

<!-- Each group has values of its own. -->
<Combobox options={groups} empty="None" bind:value={fruit} />
<MultiCombobox options={groups} empty="None" {removeLabel} bind:value={fruits} />
<PopupCombobox options={groups} empty="None" searchLabel="Search" bind:value={fruit} />

<!-- @ts-expect-error cannot hold a fruit -->
<Combobox options={groups} empty="None" bind:value={vegetable} />
<!-- @ts-expect-error cannot hold a fruit -->
<Combobox {options} empty="None" bind:value={vegetable} />
<!-- @ts-expect-error the buttons that remove an option need a name -->
<MultiCombobox {options} empty="None" />
<!-- @ts-expect-error the search field needs a name -->
<PopupCombobox {options} empty="None" />
<!-- @ts-expect-error what to say when nothing matches -->
<Combobox {options} />
