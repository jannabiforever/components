<script lang="ts">
	// Used by tests/radio-group-rules.spec.ts to see what each key does.
	import { Radio, RadioGroup, useRadioGroup } from '#lib/radio-group/index.js';

	const values = ['a', 'b', 'c', 'd'] as const;
	const chosen = useRadioGroup<(typeof values)[number]>('a');
	const empty = useRadioGroup<(typeof values)[number]>();
	const stops = useRadioGroup<(typeof values)[number]>('a');
	const rtl = useRadioGroup<(typeof values)[number]>('a');
	const groups = [
		['chosen', chosen, 'ltr'],
		['empty', empty, 'ltr'],
		['stops', stops, 'ltr'],
		['rtl', rtl, 'rtl']
	] as const;
</script>

{#each groups as [id, of, dir] (id)}
	<button>before</button>
	<RadioGroup {of} {id} {dir} ends={id === 'stops' ? 'stop' : 'wrap'} aria-label={id}>
		{#each values as value (value)}
			<Radio {of} {value} aria-label={value} disabled={value === 'c'} />
		{/each}
	</RadioGroup>
	<button>after</button>
{/each}
