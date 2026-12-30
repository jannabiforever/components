<script lang="ts">
	import {
		Field,
		FieldDescription,
		FieldError,
		FieldGroup,
		FieldLabel
	} from '#lib/field/index.js';
	import { FileInput, Input, NumberInput } from '#lib/input/index.js';

	let email = $state('jane@');
	let picture = $state<FileList | null>(null);
	let query = $state('');
	let searched = $state('');
	let name = $state<string>();
	let seats = $state<number | null>();
	let attachments = $state<FileList | null>(null);
	let sent = $state('');

	const names = (files: FileList | null) => Array.from(files ?? [], (file) => file.name).join(', ');

	function send(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
		event.preventDefault();
		sent = [...new FormData(event.currentTarget)]
			.map(([key, value]) => `${key}=${value instanceof File ? value.name : value}`)
			.join(' ');
	}
</script>

<h1>Input</h1>

<div class="stack">
	<Input aria-label="Basic" placeholder="Enter text" class="mine" data-testid="basic" />

	<Field>
		<FieldLabel>Username</FieldLabel>
		<Input autocomplete="username" placeholder="jane" />
		<FieldDescription>Letters and numbers only.</FieldDescription>
	</Field>

	<Field disabled>
		<FieldLabel>Workspace</FieldLabel>
		<Input value="acme" />
		<FieldDescription>Only the owner can change this.</FieldDescription>
	</Field>

	<Field invalid={/^\S+@\S+$/.test(email) ? [] : ['Enter a whole email address.']}>
		<FieldLabel>Email</FieldLabel>
		<Input type="email" bind:value={email} />
		<FieldError />
	</Field>

	<Field>
		<FieldLabel>Picture</FieldLabel>
		<FileInput accept="image/*" bind:files={picture} data-testid="picture" />
		<FieldDescription>
			Chosen: <span data-testid="picture-name">{names(picture) || 'none'}</span>
			<button type="button" onclick={() => (picture = null)}>Clear</button>
		</FieldDescription>
	</Field>

	<form
		class="inline"
		onsubmit={(event) => {
			event.preventDefault();
			searched = query;
		}}
	>
		<Input type="search" aria-label="Search" placeholder="Search..." bind:value={query} />
		<button>Search</button>
	</form>
	<p>Searched for: <span data-testid="searched">{searched}</span></p>

	<div class="grid">
		<Field>
			<FieldLabel>Start</FieldLabel>
			<Input type="date" />
		</Field>
		<Field>
			<FieldLabel>Time</FieldLabel>
			<Input type="time" />
		</Field>
	</div>

	<form onsubmit={send} data-testid="form">
		<FieldGroup>
			<Field required>
				<FieldLabel>Full name</FieldLabel>
				<Input name="name" defaultValue="Jane" bind:value={name} />
			</Field>
			<Field>
				<FieldLabel>Seats</FieldLabel>
				<NumberInput
					name="seats"
					min={1}
					defaultValue={2}
					bind:value={seats}
					data-testid="seats"
				/>
			</Field>
			<Field>
				<FieldLabel>Attachments</FieldLabel>
				<FileInput name="files" multiple bind:files={attachments} />
			</Field>
			<div class="inline">
				<button>Send</button>
				<button type="reset">Reset</button>
			</div>
		</FieldGroup>
	</form>
	<!-- Not an <output>: a form reset rewrites the text of those too. -->
	<p data-testid="values">{JSON.stringify([name, seats, names(attachments)])}</p>
	<p data-testid="sent">{sent}</p>

	<div class="stack" dir="rtl" lang="ar">
		<Field>
			<FieldLabel>الاسم</FieldLabel>
			<Input placeholder="اكتب اسمك" />
		</Field>
		<Field>
			<FieldLabel>صورة</FieldLabel>
			<FileInput />
		</Field>
	</div>
</div>

<style>
	.stack {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		max-width: 28rem;
	}
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: calc(var(--ui-space) * 4);
	}
	.inline {
		display: flex;
		gap: calc(var(--ui-space) * 2);
	}
	p {
		margin: 0;
		font-size: var(--ui-text-sm);
	}
</style>
