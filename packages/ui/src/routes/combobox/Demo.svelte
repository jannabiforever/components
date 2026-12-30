<script lang="ts">
	import {
		Combobox,
		MultiCombobox,
		PopupCombobox,
		type ComboboxItem,
		type ListEntries
	} from '#lib/combobox/index.js';
	import * as Dialog from '#lib/dialog/index.js';
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';

	const fruits = [
		{ value: 'apple', label: 'Apple' },
		{ value: 'apricot', label: 'Apricot' },
		{ value: 'banana', label: 'Banana' },
		{ value: 'cherry', label: 'Cherry', disabled: true },
		{ value: 'hallabong', label: '한라봉' }
	] as const;
	type Fruit = (typeof fruits)[number]['value'];
	type Zone = 'seoul' | 'singapore' | 'london' | 'paris';
	// Named here, because TypeScript only takes the values of the first group by itself.
	const zones: ListEntries<ComboboxItem<Zone> & { offset: string }> = [
		{
			label: 'Asia',
			items: [
				{ value: 'seoul', label: 'Seoul', offset: '+9' },
				{ value: 'singapore', label: 'Singapore', offset: '+8' }
			]
		},
		{
			label: 'Europe',
			items: [
				{ value: 'london', label: 'London', offset: '0' },
				{ value: 'paris', label: 'Paris', offset: '+1' }
			]
		}
	];
	const years = Array.from({ length: 80 }, (_, index) => ({
		value: 1950 + index,
		label: String(1950 + index)
	}));

	let fruit = $state<Fruit>();
	let basket: readonly Fruit[] = $state(['apple']);
	let zone = $state<Zone | undefined>('seoul');
	let year = $state<number | undefined>(2020);
	let changes = $state(0);
	let sent = $state('');
	let found = $state.raw<{ value: number; label: string }[]>([]);
	let repo = $state<number>();
	const dialog = Dialog.use();

	/** Stands in for a server: it only ever gives back what matches. */
	function search(query: string) {
		setTimeout(() => {
			found = query === '' ? [] : [1, 2, 3].map((n) => ({ value: n, label: `${query}-${n}` }));
		}, 50);
	}
</script>

<form
	onsubmit={(event) => {
		event.preventDefault();
		const data = [...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${value}`);
		sent = data.join('&');
	}}
>
	<Field required>
		<FieldLabel>Fruit</FieldLabel>
		<Combobox name="fruit" options={fruits} bind:value={fruit} onchange={() => changes++} placeholder="Search fruit" empty="No fruit found" clearLabel="Clear fruit" />
		<FieldDescription>Type to search.</FieldDescription>
	</Field>
	<Field>
		<FieldLabel>Basket</FieldLabel>
		<MultiCombobox name="basket" options={fruits} bind:value={basket} placeholder="Add fruit" empty="No fruit found" removeLabel={(label) => `Remove ${label}`} />
	</Field>
	<Field>
		<FieldLabel>Time zone</FieldLabel>
		<PopupCombobox name="zone" options={zones} bind:value={zone} placeholder="Choose a zone" searchLabel="Search time zones" empty="No zone found">
			{#snippet item({ label, offset })}{label} <small>{offset}</small>{/snippet}
		</PopupCombobox>
	</Field>
	<p><button>Send</button> <button type="reset">Reset</button></p>
	<output>{sent}</output> <span data-testid="changes">{changes}</span>
</form>

<div class="more">
	<Combobox aria-label="Year" options={years} bind:value={year} highlight="none" empty="No year found" />
	<Combobox aria-label="Repository" options={found} bind:value={repo} matches={() => true} onsearch={search} placeholder="Search on a server" empty="Nothing found" />
	<Field invalid={['Choose a fruit.']}>
		<FieldLabel>Invalid</FieldLabel>
		<Combobox size="sm" options={fruits} empty="No fruit found" />
		<FieldError />
	</Field>
	<Combobox aria-label="Disabled" disabled value="apple" options={fruits} empty="No fruit found" />
	<button onclick={() => dialog.open()}>Open dialog</button>
</div>

<Dialog.Content of={dialog} closeLabel="Close">
	{#snippet children()}
		<Dialog.Title>Order</Dialog.Title>
		<Combobox aria-label="In a dialog" options={fruits} empty="No fruit found" />
	{/snippet}
</Dialog.Content>

<style>
	form,
	.more {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		max-width: 20rem;
		margin-block-end: calc(var(--ui-space) * 6);
	}
	small {
		color: var(--ui-muted-foreground);
	}
</style>
