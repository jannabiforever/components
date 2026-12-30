<!-- Type tests for what a caller gets without writing any types. Never rendered. -->
<script lang="ts">
	import { MultiSelect, Select } from './index.js';

	const options = [
		{ value: 'apple', label: 'Apple', emoji: '🍎' },
		{ value: 'banana', label: 'Banana', emoji: '🍌' }
	] as const;
	type Fruit = 'apple' | 'banana';

	let fruit = $state<Fruit>();
	let fruits = $state<readonly Fruit[]>([]);
	let vegetable = $state<'carrot'>();
</script>

<Select {options} bind:value={fruit} onchange={(value) => value satisfies Fruit}>
	{#snippet item(one)}{one.emoji satisfies string}{/snippet}
</Select>
<MultiSelect {options} bind:value={fruits} onchange={(value) => value satisfies Fruit[]} />
<Select
	options={[{ value: 1, label: 'One' }, { value: 2, label: 'Two' }]}
	onchange={(value) => value satisfies 1 | 2}
/>

<Select
	options={[{ value: 'apple', label: 'Apple' }, { value: 'banana', label: 'Banana' }]}
	bind:value={fruit}
/>

<!-- @ts-expect-error cannot hold a fruit -->
<Select {options} bind:value={vegetable} />
