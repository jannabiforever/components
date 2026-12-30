<script lang="ts">
	import * as Tabs from '#lib/tabs/index.js';
	import type { TabsRules } from '#lib/tabs/index.js';

	const names = ['account', 'password', 'billing', 'team'] as const;

	let orientation = $state<TabsRules['orientation']>('horizontal');
	let activation = $state<TabsRules['activation']>('automatic');
	let ends = $state<TabsRules['ends']>('wrap');
	let disabledItems = $state<TabsRules['disabledItems']>('skip');
	let keep = $state(false);
	let billing = $state(true);

	const tabs = Tabs.use<(typeof names)[number]>('account', () => ({
		orientation,
		activation,
		ends,
		disabledItems
	}));
</script>

<h1>Tabs</h1>

<Tabs.List of={tabs} aria-label="Settings">
	{#each names as name (name)}
		{#if name !== 'billing' || billing}
			<Tabs.Trigger of={tabs} value={name} disabled={name === 'password'}>{name}</Tabs.Trigger>
		{/if}
	{/each}
</Tabs.List>
{#each names as name (name)}
	{#if name !== 'billing' || billing}
		<Tabs.Panel of={tabs} value={name} inactive={keep ? 'keep' : 'unmount'}>
			<label>Note for {name} <input /></label>
		</Tabs.Panel>
	{/if}
{/each}

<p>Selected: <output>{tabs.value}</output></p>
<p>
	<select aria-label="Orientation" bind:value={orientation}>
		<option>horizontal</option><option>vertical</option>
	</select>
	<select aria-label="Activation" bind:value={activation}>
		<option>automatic</option><option>manual</option>
	</select>
	<select aria-label="Ends" bind:value={ends}><option>wrap</option><option>stop</option></select>
	<select aria-label="Disabled tabs" bind:value={disabledItems}>
		<option>skip</option><option>reach</option>
	</select>
	<label><input type="checkbox" bind:checked={keep} /> Keep inactive panels</label>
	<label><input type="checkbox" bind:checked={billing} /> Show billing</label>
	<button onclick={() => (tabs.value = 'team')}>Select team</button>
</p>
