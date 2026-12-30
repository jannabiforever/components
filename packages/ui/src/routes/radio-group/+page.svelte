<script lang="ts">
	import {
		Field,
		FieldContent,
		FieldDescription,
		FieldError,
		FieldLabel
	} from '#lib/field/index.js';
	import { Radio, RadioGroup, useRadioGroup } from '#lib/radio-group/index.js';

	const density = useRadioGroup<'default' | 'comfortable' | 'compact'>('comfortable');
	const plan = useRadioGroup<'plus' | 'pro' | 'enterprise'>('plus');
	const size = useRadioGroup<'s' | 'm' | 'l'>();
	const locked = useRadioGroup<'a' | 'b'>('a');
	const arabic = useRadioGroup<'yes' | 'no'>('yes');

	const densities = [
		['default', 'Default', 'Standard spacing.'],
		['comfortable', 'Comfortable', 'More space between items.'],
		['compact', 'Compact', 'Fits the most on a page.']
	] as const;
	const plans = [
		['plus', 'Plus', 'For individuals and small teams.'],
		['pro', 'Pro', 'For growing businesses.'],
		['enterprise', 'Enterprise', 'For large teams.']
	] as const;

	let changes = $state<string[]>([]);
	let sent = $state('');
	let showDefault = $state(true);
</script>

<h1>Radio Group</h1>

<div class="demos">
	<section>
		<h2>With labels</h2>
		<RadioGroup of={density} aria-label="Density" data-testid="density">
			{#each densities as [value, label] (value)}
				{#if value !== 'comfortable' || showDefault}
					<label class="option"><Radio of={density} {value} />{label}</label>
				{/if}
			{/each}
		</RadioGroup>
		<p>
			<button onclick={() => (density.value = 'compact')}>Choose compact</button>
			<button onclick={() => (showDefault = !showDefault)}>Toggle comfortable</button>
		</p>
	</section>

	<section>
		<h2>Cards</h2>
		<Field>
			<FieldLabel>Plan</FieldLabel>
			<FieldDescription>You can change this later.</FieldDescription>
			<RadioGroup of={plan}>
				{#each plans as [value, label, description] (value)}
					<Field orientation="horizontal" variant="card" data-testid={value}>
						<FieldContent>
							<FieldLabel>{label}</FieldLabel>
							<FieldDescription>{description}</FieldDescription>
						</FieldContent>
						<Radio of={plan} {value} />
					</Field>
				{/each}
			</RadioGroup>
		</Field>
	</section>

	<section>
		<h2>In a form</h2>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				sent = JSON.stringify([...new FormData(event.currentTarget)]);
			}}
		>
			<Field required invalid={size.value ? false : ['Choose a size.']}>
				<FieldLabel>Size</FieldLabel>
				<RadioGroup of={size} name="size" onvaluechange={(value) => (changes = [...changes, value])}>
					<label class="option"><Radio of={size} value="s" />Small</label>
					<label class="option"><Radio of={size} value="m" disabled />Medium</label>
					<label class="option"><Radio of={size} value="l" />Large</label>
				</RadioGroup>
				<FieldError />
			</Field>
			<Field>
				<FieldLabel>Not sent</FieldLabel>
				<RadioGroup of={arabic} dir="rtl" lang="ar">
					<label class="option"><Radio of={arabic} value="yes" />نعم</label>
					<label class="option"><Radio of={arabic} value="no" />لا</label>
				</RadioGroup>
			</Field>
			<p><button>Send</button> <button type="reset">Reset</button></p>
		</form>
		<output data-testid="sent">{sent}</output>
		<output data-testid="changes">{changes.join(' ')}</output>
	</section>

	<section>
		<h2>Disabled</h2>
		<Field disabled>
			<FieldLabel>Locked</FieldLabel>
			<RadioGroup of={locked}>
				<Field orientation="horizontal">
					<Radio of={locked} value="a" /><FieldLabel>First</FieldLabel>
				</Field>
				<Field orientation="horizontal">
					<Radio of={locked} value="b" /><FieldLabel>Second</FieldLabel>
				</Field>
			</RadioGroup>
		</Field>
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
	.option {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		width: fit-content;
		font-size: var(--ui-text-sm);
	}
</style>
