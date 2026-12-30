<script lang="ts">
	import {
		Field,
		FieldContent,
		FieldDescription,
		FieldError,
		FieldGroup,
		FieldLabel,
		FieldLegend,
		FieldSeparator,
		FieldSet
	} from '#lib/field/index.js';
	// Plain inputs, so this page does not depend on the Input component.
	import Input from './Input.svelte';

	let password = $state('abc');
	let plan = $state('team');
	let off = $state(false);

	const issues = $derived([
		password.length < 8 && 'Use at least 8 characters.',
		!/\d/.test(password) && 'Use at least one number.'
	].filter((issue) => issue !== false));
</script>

<h1>Field</h1>

<label><input type="checkbox" bind:checked={off} /> Disable billing</label>

<form onsubmit={(event) => event.preventDefault()}>
	<FieldGroup>
		<Field>
			<FieldLabel>Name</FieldLabel>
			<Input autocomplete="name" />
			<FieldDescription>As printed on your card. <a href="#help">Need help?</a></FieldDescription>
			<FieldError />
		</Field>

		<Field invalid={issues} required>
			<FieldLabel>Password</FieldLabel>
			<Input type="password" autocomplete="new-password" bind:value={password} />
			<FieldError />
		</Field>

		<Field orientation="responsive" data-testid="responsive">
			<FieldContent>
				<FieldLabel>Nickname</FieldLabel>
				<FieldDescription>Shown to your team.</FieldDescription>
			</FieldContent>
			<Input />
		</Field>

		<FieldSeparator>or</FieldSeparator>

		<FieldSet disabled={off}>
			<FieldLegend>Plan</FieldLegend>
			<FieldDescription>You can change this later.</FieldDescription>
			<FieldGroup>
				<Field orientation="horizontal" variant="card" data-testid="solo">
					<FieldContent>
						<FieldLabel>Solo</FieldLabel>
						<FieldDescription>For one person. <a href="#solo">Details</a></FieldDescription>
					</FieldContent>
					<Input type="radio" name="plan" value="solo" bind:group={plan} />
				</Field>
				<Field orientation="horizontal" variant="card" data-testid="team">
					<FieldContent>
						<FieldLabel>Team</FieldLabel>
						<FieldDescription>For up to ten people.</FieldDescription>
					</FieldContent>
					<Input type="radio" name="plan" value="team" bind:group={plan} />
				</Field>
			</FieldGroup>
		</FieldSet>

		<Field variant="card" data-testid="country">
			<FieldLabel>Country</FieldLabel>
			<select><option>Korea</option><option>Japan</option></select>
		</Field>

		<FieldSeparator />

		<Field orientation="horizontal" invalid={['Agree to continue.']}>
			<Input type="checkbox" />
			<FieldContent>
				<FieldLabel>I agree to the terms</FieldLabel>
				<FieldError />
			</FieldContent>
		</Field>
	</FieldGroup>
</form>

<style>
	form {
		max-width: 32rem;
		margin-top: calc(var(--ui-space) * 6);
	}
</style>
