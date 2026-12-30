<script lang="ts">
	import FieldError from './Error.svelte';
	import Field from './Field.svelte';
	import Input from './Input.svelte';
	import Label from './Label.svelte';
	import FieldSet from './FieldSet.svelte';
	import Slider from './Slider.svelte';
	import Text from './Text.svelte';
	import Trigger from './Trigger.svelte';

	let email = $state('nobody');
	let help = $state(true);
	let setDisabled = $state(false);
	let checked = $state(false);
	let clicks = $state(0);

	const issues = $derived(email.includes('@') ? [] : [{ message: 'Enter an email address' }]);
</script>

<h1>Field</h1>

<label><input type="checkbox" bind:checked={help} /> Show help</label>
<label><input type="checkbox" bind:checked={setDisabled} /> Disable the set</label>
<output>{clicks}</output>

<Field invalid={issues} required>
	<Label>Email</Label>
	{#if help}<Text as="description">We never share it.</Text>{/if}
	<Input
		type="email"
		value={email}
		aria-describedby="own"
		oninput={(event) => (email = event.currentTarget.value)}
	/>
	<FieldError />
</Field>
<p id="own">Work address preferred.</p>

<Field>
	<Label onclick={(event) => event.preventDefault()}>Prevented</Label>
	<Input id="my-id" />
</Field>

<Field invalid required>
	<Label>Fruit <a href="#fruit">what is this</a></Label>
	<Trigger role="combobox" labelClick="focus" aria-expanded="false" aria-controls="none" onclick={() => clicks++}>
		Apple
	</Trigger>
</Field>

<Field>
	<Label>Airplane mode</Label>
	<Trigger role="switch" labelClick="activate" aria-checked={checked} onclick={() => (checked = !checked)} />
</Field>

<Field>
	<Label>Date</Label>
	<Trigger role="button" labelClick="focus">30 Dec</Trigger>
</Field>

<FieldSet disabled={setDisabled} invalid={['Pick a volume']}>
	<legend>Sound</legend>
	<Text as="description">Applies everywhere.</Text>
	<Field>
		<Label>Volume</Label>
		<Slider labelClick="activate" onclick={() => clicks++} />
	</Field>
	<Field>
		<Text as="title">Balance</Text>
		<Input />
	</Field>
	<FieldError />
</FieldSet>

<Input aria-label="Alone" required />
