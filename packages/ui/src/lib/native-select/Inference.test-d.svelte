<!-- Type tests for what a caller gets without writing any types. Never rendered. -->
<script lang="ts">
	import { NativeSelect } from './index.js';

	type Fruit = 'apple' | 'banana';
	const groups = [
		{ label: 'Red', items: [{ value: 'apple', label: 'Apple' }] },
		{ label: 'Yellow', items: [{ value: 'banana', label: 'Banana' }] }
	] as const;

	let fruit = $state<Fruit>();
	let vegetable = $state<'carrot'>();
</script>

<NativeSelect
	options={[{ value: 'apple', label: 'Apple' }, { value: 'banana', label: 'Banana' }]}
	bind:value={fruit}
	onvaluechange={(value) => value satisfies Fruit}
/>
<NativeSelect
	options={[{ value: 1, label: 'One' }, { value: 2, label: 'Two' }]}
	onvaluechange={(value) => value satisfies 1 | 2}
/>
<!-- Each group has values of its own. -->
<NativeSelect options={groups} bind:value={fruit} onvaluechange={(value) => value satisfies Fruit} />
<NativeSelect
	options={[
		{ value: 'apple', label: 'Apple' },
		{ label: 'Yellow', items: [{ value: 'banana', label: 'Banana' }] }
	]}
	bind:value={fruit}
/>

<!-- @ts-expect-error not one of the options -->
<NativeSelect options={[{ value: 'apple', label: 'Apple' }]} value="carrot" />
<!-- @ts-expect-error not in any group -->
<NativeSelect options={groups} value="carrot" />
<!-- @ts-expect-error cannot hold a fruit -->
<NativeSelect options={groups} bind:value={vegetable} />
