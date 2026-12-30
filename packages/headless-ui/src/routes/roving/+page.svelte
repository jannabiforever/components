<script lang="ts">
	import { createRovingGroup, type RovingRules } from '#lib/roving/index.js';

	let axis = $state<RovingRules['axis']>('horizontal');
	let ends = $state<RovingRules['ends']>('wrap');
	let disabledItems = $state<RovingRules['disabledItems']>('skip');
	let entry = $state<RovingRules['entry']>('current');
	let rtl = $state(false);
	let names = $state(['A', 'B', 'C', 'D']);
	let current = $state('C');
	let disabled = $state('B');
	let hidden = $state('');
	let moves: string[] = $state([]);

	const group = createRovingGroup(() => ({ axis, ends, disabledItems, entry }));
</script>

<h1>Roving</h1>
<p>Tab enters the group once. Arrow keys, Home and End move inside it.</p>

<button>Before</button>
<div role="toolbar" aria-label="Group" dir={rtl ? 'rtl' : 'ltr'}>
	{#each names as name (name)}
		<button
			aria-disabled={name === disabled}
			aria-current={name === current}
			hidden={name === hidden}
			{@attach group.item(() => ({
				disabled: name === disabled,
				current: name === current,
				onmove: () => moves.push(name)
			}))}>{name}</button
		>
	{/each}
	<input aria-label="Text" value="text" {@attach group.item()} />
</div>
<button>After</button>

<p>
	<label>
		Axis
		<select aria-label="Axis" bind:value={axis}>
			<option>horizontal</option><option>vertical</option><option>both</option>
		</select>
	</label>
	<label>
		Ends <select aria-label="Ends" bind:value={ends}><option>wrap</option><option>stop</option></select>
	</label>
	<label>
		Disabled items
		<select aria-label="Disabled items" bind:value={disabledItems}><option>skip</option><option>reach</option></select>
	</label>
	<label>
		Entry
		<select aria-label="Entry" bind:value={entry}><option>current</option><option>last-focused</option></select>
	</label>
	<label><input type="checkbox" bind:checked={rtl} /> Right to left</label>
</p>
<p>
	<label>Current <input bind:value={current} /></label>
	<label>Disabled <input bind:value={disabled} /></label>
	<label>Hidden <input bind:value={hidden} /></label>
	<button onclick={() => names.reverse()}>Reverse</button>
	<button onclick={() => names.shift()}>Remove first</button>
</p>
<p>Moved to: <output>{moves.join(' ')}</output></p>
