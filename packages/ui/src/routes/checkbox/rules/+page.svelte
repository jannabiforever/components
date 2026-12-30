<script lang="ts">
	import { Checkbox, type CheckboxState } from '#lib/checkbox/index.js';

	const states: CheckboxState[] = [false, true, 'indeterminate'];
	const current = $state<CheckboxState[]>([...states]);
</script>

<h1>Checkbox states</h1>
<form>
	{#each states as state, index (state)}
		<p>
			<label>
				<Checkbox name={String(state)} aria-label={String(state)} required bind:checked={current[index]} />
				{current[index]}
			</label>
		</p>
	{/each}
	<button type="reset">Reset</button>
</form>
