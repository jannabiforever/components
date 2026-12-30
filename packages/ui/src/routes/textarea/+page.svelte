<script lang="ts">
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';
	import { Textarea } from '#lib/textarea/index.js';

	let bio = $state('');
	let feedback = $state('Too short');
	let note = $state<string>();
	const issues = $derived(feedback.length < 10 ? ['Use at least 10 characters.'] : []);
</script>

<h1>Textarea</h1>

<form>
	<Field>
		<FieldLabel>Bio</FieldLabel>
		<Textarea bind:value={bio} maxRows={6} placeholder="Tell us about yourself" />
		<FieldDescription>Grows with the text, up to 6 lines.</FieldDescription>
	</Field>

	<Field>
		<FieldLabel>Notes</FieldLabel>
		<Textarea sizing="drag" rows={3} placeholder="Drag the corner to make room" />
	</Field>

	<Field>
		<FieldLabel>Address</FieldLabel>
		<Textarea sizing="fixed" rows={3} placeholder="Always 3 lines" />
	</Field>

	<Field invalid={issues} required>
		<FieldLabel>Feedback</FieldLabel>
		<Textarea bind:value={feedback} />
		<FieldError />
	</Field>

	<Field disabled>
		<FieldLabel>Locked</FieldLabel>
		<Textarea value="You cannot edit this." />
	</Field>

	<Textarea aria-label="Message" defaultValue="Hi" bind:value={note} class="mine" />
	<!-- Not an <output>: a form reset rewrites the text of those too. -->
	<p>Message: <span data-testid="message">{note}</span></p>
	<button type="reset">Reset</button>
</form>

<style>
	form {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		max-width: 28rem;
	}
	button {
		justify-self: start;
	}
</style>
