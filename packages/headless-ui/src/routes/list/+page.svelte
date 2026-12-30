<script lang="ts">
	import { chooseMany, List, type ListItem } from '#lib/list/index.js';

	const fruits: ListItem<string>[] = [
		{ value: 'none', label: 'Acai', disabled: true },
		{ value: 'apple', label: 'Apple' },
		{ value: 'apricot', label: 'Apricot' },
		{ value: 'banana', label: 'Banana' },
		{ value: 'blueberry', label: 'Blueberry' },
		{ value: 'cherry', label: 'Cherry', disabled: true },
		{ value: 'passion', label: 'Passion fruit' },
		{ value: 'passionate', label: 'Passionate' },
		{ value: 'hallabong', label: '한라봉' },
		{ value: 'honey', label: '허니듀' }
	];
	let ends: 'stop' | 'wrap' = $state('stop');
	let chosen: readonly string[] = $state([]);
	let search = $state('');

	const list = new List(() => ({
		id: 'list',
		items: fruits,
		ends,
		focus: 'list',
		multiple: true,
		isChosen: (value) => chosen.includes(value)
	}));
	const found = $derived(
		fruits.filter((fruit) => fruit.label.toLowerCase().includes(search.toLowerCase()))
	);
	const results = new List(() => ({
		id: 'results',
		items: found,
		ends,
		focus: 'text',
		multiple: false,
		isChosen: () => false
	}));

	function choose(item: ListItem<string> | undefined) {
		if (item && !item.disabled) chosen = chooseMany(chosen, item.value);
	}
</script>

<h1>List</h1>
<p><label><input type="checkbox" onchange={(e) => (ends = e.currentTarget.checked ? 'wrap' : 'stop')} /> Wrap</label></p>

<h2 id="fruits">Focus on the list</h2>
<div
	class="list"
	tabindex="0"
	aria-labelledby="fruits"
	{...list.listAttributes}
	role="listbox"
	{...list.focusAttributes}
	{@attach list.keepInView}
	onkeydown={(event) => {
		if (list.onkeydown(event)) return;
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			choose(list.active);
		}
	}}
>
	{#each fruits as item (item.value)}
		<div class="option" {...list.itemAttributes(item)} onclick={() => choose(item)}>{item.label}</div>
	{/each}
</div>
<output>{chosen.join(' ')}</output>

<h2 id="search">Focus in a text field</h2>
<input
	aria-labelledby="search"
	role="combobox"
	aria-expanded="true"
	aria-controls="results"
	bind:value={search}
	{...results.focusAttributes}
	onkeydown={(event) => results.onkeydown(event)}
/>
<div class="list" aria-labelledby="search" {...results.listAttributes} {@attach results.keepInView}>
	{#each found as item (item.value)}
		<div class="option" {...results.itemAttributes(item)}>{item.label}</div>
	{/each}
</div>

<style>
	.list {
		height: 90px;
		width: 200px;
		overflow: auto;
		border: 1px solid;
	}
	.option {
		height: 30px;
	}
	.option:global([data-active]) {
		background: lightblue;
	}
	.option[aria-selected='true'] {
		font-weight: bold;
	}
	.option[aria-disabled] {
		opacity: 0.4;
	}
</style>
