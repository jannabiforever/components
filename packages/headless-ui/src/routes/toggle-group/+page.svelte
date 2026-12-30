<script lang="ts">
	import * as ToggleGroup from '#lib/toggle-group/index.js';
	import type { ToggleGroupRules } from '#lib/toggle-group/index.js';

	const names = ['a', 'b', 'c', 'd'] as const;
	type Name = (typeof names)[number];

	let orientation = $state<ToggleGroupRules['orientation']>('horizontal');
	let ends = $state<ToggleGroupRules['ends']>('wrap');
	let disabledItems = $state<ToggleGroupRules['disabledItems']>('skip');
	let disabled = $state(false);
	const options = () => ({ orientation, ends, disabledItems, disabled });

	const one = ToggleGroup.useOne<Name>('a', options);
	const optional = ToggleGroup.useOptional<Name>(undefined, options);
	const many = ToggleGroup.useMany<Name>(['c'], options);
</script>

<h1>Toggle group</h1>

{#each [['one', one], ['optional', optional], ['many', many]] as const as [label, group] (label)}
	<ToggleGroup.Root of={group} aria-label={label}>
		{#each names as name (name)}
			<ToggleGroup.Item of={group} value={name} disabled={name === 'b'}>{name}</ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>
	<p>On: <output aria-label="{label} value">{JSON.stringify(group.value) ?? 'undefined'}</output></p>
{/each}

<p>
	<select aria-label="Orientation" bind:value={orientation}>
		<option>horizontal</option><option>vertical</option>
	</select>
	<select aria-label="Ends" bind:value={ends}><option>wrap</option><option>stop</option></select>
	<select aria-label="Disabled items" bind:value={disabledItems}>
		<option>skip</option><option>reach</option>
	</select>
	<label><input type="checkbox" bind:checked={disabled} /> Disable all</label>
	<button onclick={() => (many.value = ['a', 'd'])}>Turn on a and d</button>
</p>
