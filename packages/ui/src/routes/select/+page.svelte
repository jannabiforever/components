<script lang="ts">
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';
	import { MultiSelect, Select } from '#lib/select/index.js';

	type Fruit = 'apple' | 'banana' | 'blueberry' | 'cherry';
	let fruit = $state<Fruit>();
	let zone = $state<string | undefined>('seoul');
	let toppings: readonly ('nuts' | 'honey' | 'mint')[] = $state([]);
	let disabled = $state(false);
	let sent = $state('');
	let changes = $state(0);
	let dialog = $state<HTMLDialogElement>();

	const fruits = [
		{ value: 'apple', label: 'Apple' },
		{ value: 'banana', label: 'Banana' },
		{ value: 'blueberry', label: 'Blueberry' },
		{ value: 'cherry', label: 'Cherry', disabled: true }
	] as const;
	const zones = [
		{
			label: 'Asia',
			items: [
				{ value: 'seoul', label: '서울', offset: '+9' },
				{ value: 'tokyo', label: 'Tokyo', offset: '+9' },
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
	const years = Array.from({ length: 60 }, (_, index) => ({ value: 1980 + index, label: `${1980 + index}` }));
	let year = $state<number | undefined>(2026);
</script>

<h1>Select</h1>

<form
	onsubmit={(event) => {
		event.preventDefault();
		sent = new URLSearchParams([...new FormData(event.currentTarget)].map(([key, value]) => [key, String(value)])).toString();
	}}
>
	<p>
		<label for="fruit">Fruit</label>
		<Select id="fruit" name="fruit" required placeholder="Choose a fruit" options={fruits} bind:value={fruit} onvaluechange={() => changes++} {disabled} />
	</p>
	<p>
		<Select name="zone" aria-label="Time zone" size="sm" options={zones} bind:value={zone}>
			{#snippet item({ label, offset })}{label} <small>{offset}</small>{/snippet}
		</Select>
	</p>
	<p>
		<MultiSelect name="topping" aria-label="Toppings" placeholder="No toppings" options={[{ value: 'nuts', label: 'Nuts' }, { value: 'honey', label: 'Honey' }, { value: 'mint', label: 'Mint' }]} bind:value={toppings} />
	</p>
	<p><Select aria-label="Year" options={years} bind:value={year} /></p>
	<button>Send</button> <button type="reset">Reset</button>
	<output>{sent}</output> <span data-testid="changes">{changes}</span>
</form>

<p>
	<label><input type="checkbox" bind:checked={disabled} /> Disable fruit</label>
	<Select aria-label="Invalid" aria-invalid="true" placeholder="Invalid" options={fruits} />
	<Select aria-label="Disabled" disabled value="apple" options={fruits} />
</p>

<label>Inside a label <Select placeholder="Choose" options={fruits} /></label>

<Field invalid={['Choose a plan.']} required>
	<FieldLabel>Plan</FieldLabel>
	<Select placeholder="No plan" options={[{ value: 'solo', label: 'Solo' }, { value: 'team', label: 'Team' }]} />
	<FieldDescription>You can change it later.</FieldDescription>
	<FieldError />
</Field>

<button onclick={() => dialog?.showModal()}>Open dialog</button>
<dialog bind:this={dialog} aria-label="Order">
	<Select aria-label="In a dialog" placeholder="Choose" options={fruits} />
</dialog>
