<script lang="ts">
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';
	import { NativeSelect } from '#lib/native-select/index.js';

	const statuses = [
		{ value: 'todo', label: 'Todo' },
		{ value: 'doing', label: 'In progress' },
		{ value: 'done', label: 'Done' },
		{ value: 'cancelled', label: 'Cancelled', disabled: true }
	] as const;
	const departments = [
		{ value: '', label: 'No department' },
		{
			label: 'Engineering',
			items: [
				{ value: 'frontend', label: 'Frontend' },
				{ value: 'backend', label: 'Backend' }
			]
		},
		{ label: 'Sales', items: [{ value: 'account', label: 'Account manager' }] }
	] as const;
	const seats = [
		{ value: 1, label: '1 seat' },
		{ value: 5, label: '5 seats' },
		{ value: 10, label: '10 seats' }
	] as const;

	let status = $state<(typeof statuses)[number]['value']>();
	let count = $state<(typeof seats)[number]['value']>(5);
	let changes = $state<number[]>([]);
	let sent = $state('');
</script>

<h1>Native Select</h1>

<form
	onsubmit={(event) => {
		event.preventDefault();
		sent = new URLSearchParams(
			[...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value)])
		).toString();
	}}
>
	<Field required>
		<FieldLabel>Status</FieldLabel>
		<NativeSelect options={statuses} bind:value={status} name="status" placeholder="Choose a status" />
		<FieldDescription>Cancelled cannot be chosen.</FieldDescription>
	</Field>

	<Field>
		<FieldLabel>Department</FieldLabel>
		<NativeSelect options={departments} name="department" placeholder="Choose a department" />
	</Field>

	<Field>
		<FieldLabel>Seats</FieldLabel>
		<NativeSelect
			options={seats}
			bind:value={count}
			name="seats"
			onvaluechange={(value) => (changes = [...changes, value])}
		/>
	</Field>

	<Field invalid={['Choose a plan.']}>
		<FieldLabel>Plan</FieldLabel>
		<NativeSelect
			options={[{ value: 'free', label: 'Free' }, { value: 'team', label: 'Team' }]}
			placeholder="Choose a plan"
		/>
		<FieldError />
	</Field>

	<Field disabled>
		<FieldLabel>Region</FieldLabel>
		<NativeSelect options={[{ value: 'seoul', label: 'Seoul' }]} value="seoul" name="region" />
	</Field>

	<div class="row">
		<NativeSelect aria-label="Small" size="sm" options={seats} value={1} />
		<NativeSelect aria-label="Medium" options={seats} value={1} />
		<NativeSelect aria-label="Empty" options={seats} class="mine" />
		<NativeSelect
			aria-label="Right to left"
			dir="rtl"
			options={[{ value: 'todo', label: 'مهام' }, { value: 'done', label: 'منجز' }]}
			placeholder="اختر الحالة"
		/>
	</div>

	<div class="row">
		<button>Send</button>
		<button type="reset">Reset</button>
		<button type="button" onclick={() => (status = undefined)}>Clear status</button>
	</div>
	<!-- Not an <output>: a form reset rewrites the text of those too. -->
	<p>
		Status: <span data-testid="status">{JSON.stringify(status) ?? 'nothing'}</span>, seats:
		<span data-testid="seats">{JSON.stringify(count)}</span>, changes:
		<span data-testid="changes">{JSON.stringify(changes)}</span>
	</p>
	<p>Sent: <span data-testid="sent">{sent}</span></p>
</form>

<style>
	form {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		max-width: 28rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--ui-space) * 3);
	}
</style>
