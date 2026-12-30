<script lang="ts">
	import { Checkbox, type CheckboxState } from '#lib/checkbox/index.js';

	const states: CheckboxState[] = ['unchecked', 'checked', 'indeterminate'];
	const current = $state<CheckboxState[]>([...states]);
</script>

<h1>Checkbox states</h1>
<form>
	{#each states as state, index (state)}
		<p>
			<label>
				<Checkbox name={state} aria-label={state} required bind:state={current[index]} />
				{current[index]}
			</label>
		</p>
	{/each}
	<button type="reset">Reset</button>
</form>
