<script lang="ts">
	import {
		Field,
		FieldContent,
		FieldDescription,
		FieldError,
		FieldLabel
	} from '#lib/field/index.js';
	import { Switch } from '#lib/switch/index.js';

	let airplane = $state(false);
	let terms = $state(false);
	let guarded = $state(false);
	let wifi = $state<boolean>();
	let calls = $state<boolean[]>([]);
	let sent = $state('');

	function send(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
		event.preventDefault();
		sent = new URLSearchParams(
			[...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value)])
		).toString();
	}
</script>

<h1>Switch</h1>

<div class="demos">
	<Field orientation="horizontal">
		<Switch bind:checked={airplane} oncheckedchange={(checked) => calls.push(checked)} />
		<FieldLabel>Airplane mode</FieldLabel>
	</Field>
	<p>
		Airplane mode is <span data-testid="airplane">{airplane ? 'on' : 'off'}</span>, flipped by you:
		<span data-testid="calls">{calls.join(' ')}</span>
		<button type="button" onclick={() => (airplane = !airplane)}>Flip from the app</button>
	</p>

	<Field orientation="horizontal">
		<Switch size="sm" checked />
		<FieldLabel>Small</FieldLabel>
	</Field>

	<Field orientation="horizontal" variant="card" data-testid="card">
		<FieldContent>
			<FieldLabel>Share across devices</FieldLabel>
			<FieldDescription>Focus turns off on all of them when you leave the app.</FieldDescription>
		</FieldContent>
		<Switch checked />
	</Field>

	<Field orientation="horizontal" invalid={terms ? [] : ['Accept the terms to continue.']}>
		<Switch bind:checked={terms} />
		<FieldContent>
			<FieldLabel>Accept the terms</FieldLabel>
			<FieldError />
		</FieldContent>
	</Field>

	<Field orientation="horizontal" disabled>
		<Switch />
		<FieldLabel>Disabled, off</FieldLabel>
	</Field>
	<Field orientation="horizontal" disabled>
		<Switch checked />
		<FieldLabel>Disabled, on</FieldLabel>
	</Field>

	<Field orientation="horizontal">
		<Switch
			bind:checked={guarded}
			oncheckedchange={() => {
				guarded = false;
			}}
		/>
		<FieldLabel>Goes back off by itself</FieldLabel>
	</Field>

	<div dir="rtl">
		<Field orientation="horizontal">
			<Switch checked />
			<FieldLabel>وضع الطيران</FieldLabel>
		</Field>
	</div>

	<form onsubmit={send}>
		<Field orientation="horizontal">
			<Switch name="wifi" defaultChecked bind:checked={wifi} class="mine" />
			<FieldLabel>Wi-Fi</FieldLabel>
		</Field>
		<Field orientation="horizontal" required>
			<Switch name="backup" value="daily" />
			<FieldLabel>Backup (required)</FieldLabel>
		</Field>
		<p>
			Wi-Fi is <span data-testid="wifi">{wifi ? 'on' : 'off'}</span>. Sent:
			<span data-testid="sent">{sent}</span>
		</p>
		<button>Send</button>
		<button type="reset">Reset</button>
	</form>
</div>

<style>
	.demos,
	form {
		display: grid;
		gap: calc(var(--ui-space) * 5);
		max-width: 28rem;
	}
	form {
		padding-top: calc(var(--ui-space) * 5);
		border-top: 1px solid var(--ui-border);
	}
	p {
		margin: 0;
		font-size: var(--ui-text-sm);
	}
	form button {
		justify-self: start;
	}
</style>
