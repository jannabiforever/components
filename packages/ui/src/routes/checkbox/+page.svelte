<script lang="ts">
	import { Checkbox, type CheckboxState } from '#lib/checkbox/index.js';
	import {
		Field,
		FieldContent,
		FieldDescription,
		FieldError,
		FieldGroup,
		FieldLabel,
		FieldLegend,
		FieldSet
	} from '#lib/field/index.js';

	const disks = $state<{ value: string; label: string; state: CheckboxState }[]>([
		{ value: 'hard', label: 'Hard disks', state: 'checked' },
		{ value: 'external', label: 'External disks', state: 'checked' },
		{ value: 'servers', label: 'Connected servers', state: 'unchecked' }
	]);
	const all = $derived.by((): CheckboxState => {
		const count = disks.filter(({ state }) => state === 'checked').length;
		return count === 0 ? 'unchecked' : count === disks.length ? 'checked' : 'indeterminate';
	});

	let terms = $state<CheckboxState>('unchecked');
	let partial = $state<CheckboxState>('indeterminate');
	let saved = $state<CheckboxState>('unchecked');
	let changes = $state<string[]>([]);
	let sent = $state('');
</script>

<h1>Checkbox</h1>

<div class="demos">
	<section>
		<h2>With a label</h2>
		<FieldGroup>
			<Field orientation="horizontal">
				<Checkbox bind:state={terms} />
				<FieldLabel>Accept terms</FieldLabel>
			</Field>
			<Field orientation="horizontal">
				<Checkbox defaultState="checked" />
				<FieldContent>
					<FieldLabel>Send me updates</FieldLabel>
					<FieldDescription>About once a month.</FieldDescription>
				</FieldContent>
			</Field>
			<Field orientation="horizontal" disabled>
				<Checkbox state="checked" />
				<FieldLabel>Locked</FieldLabel>
			</Field>
			<label class="plain" dir="rtl" lang="ar"><Checkbox class="mine" state="checked" />موافق</label>
		</FieldGroup>
	</section>

	<section>
		<h2>Cards</h2>
		<FieldGroup>
			<Field orientation="horizontal" variant="card" data-testid="card">
				<Checkbox state="checked" />
				<FieldContent>
					<FieldLabel>Enable notifications</FieldLabel>
					<FieldDescription>You can turn them off at any time.</FieldDescription>
				</FieldContent>
			</Field>
			<Field orientation="horizontal" variant="card">
				<Checkbox />
				<FieldContent>
					<FieldLabel>Share usage data</FieldLabel>
					<FieldDescription>Helps us find problems.</FieldDescription>
				</FieldContent>
			</Field>
		</FieldGroup>
	</section>

	<section>
		<h2>A group with one name</h2>
		<form
			data-testid="disks"
			onsubmit={(event) => {
				event.preventDefault();
				sent = JSON.stringify([...new FormData(event.currentTarget)]);
			}}
		>
			<FieldSet>
				<FieldLegend variant="label">Show on the desktop</FieldLegend>
				<FieldGroup>
					<Field orientation="horizontal">
						<Checkbox
							bind:state={
								() => all,
								(next) => {
									for (const disk of disks) disk.state = next;
								}
							}
							name="all"
						/>
						<FieldLabel>Everything</FieldLabel>
					</Field>
					<div class="nested">
						{#each disks as disk (disk.value)}
							<Field orientation="horizontal">
								<Checkbox name="disk" value={disk.value} bind:state={disk.state} />
								<FieldLabel>{disk.label}</FieldLabel>
							</Field>
						{/each}
					</div>
				</FieldGroup>
			</FieldSet>
			<p><button>Send disks</button></p>
		</form>
	</section>

	<section>
		<h2>In a form</h2>
		<form
			id="settings"
			onsubmit={(event) => {
				event.preventDefault();
				sent = JSON.stringify([...new FormData(event.currentTarget)]);
			}}
		>
			<FieldGroup>
				<Field orientation="horizontal">
					<Checkbox
						name="partial"
						bind:state={partial}
						onchange={(state) => (changes = [...changes, `${state}/${partial}`])}
					/>
					<FieldLabel>Some selected</FieldLabel>
				</Field>
				<Field orientation="horizontal">
					<Checkbox name="saved" defaultState="checked" bind:state={saved} />
					<FieldLabel>Differs from the default</FieldLabel>
				</Field>
				<Field orientation="horizontal">
					<Checkbox bind:state={() => 'unchecked', () => {}} />
					<FieldLabel>Refuses every click</FieldLabel>
				</Field>
				<Field
					orientation="horizontal"
					required
					invalid={terms === 'checked' ? false : ['Accept the terms to continue.']}
				>
					<Checkbox name="terms" value="yes" bind:state={terms} />
					<FieldContent>
						<FieldLabel>I accept the terms</FieldLabel>
						<FieldError />
					</FieldContent>
				</Field>
			</FieldGroup>
			<p>
				<button>Send</button>
				<button type="reset">Reset</button>
				<button type="button" onclick={() => (partial = 'indeterminate')}>Make indeterminate</button>
			</p>
		</form>
		<output data-testid="sent">{sent}</output>
		<output data-testid="states">{partial} {saved}</output>
		<output data-testid="changes">{changes.join(' ')}</output>
	</section>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
		gap: calc(var(--ui-space) * 8);
	}
	h2 {
		font-size: var(--ui-text-sm);
		color: var(--ui-muted-foreground);
	}
	.plain {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		font-size: var(--ui-text-sm);
	}
	.nested {
		display: grid;
		gap: calc(var(--ui-space) * 3);
		padding-inline-start: calc(var(--ui-space) * 6);
	}
	output {
		display: block;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
	}
</style>
