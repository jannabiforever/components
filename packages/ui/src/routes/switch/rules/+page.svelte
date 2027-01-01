<!-- For `tests/switch-rules.spec.ts`. -->
<script lang="ts">
	import { Switch } from '#lib/switch/index.js';
	import { starts } from './starts.js';

	const current = $state(starts.map(({ checked }) => checked));
	let calls = $state('');
</script>

<h1>Switch states</h1>
<!-- Not in an `output`: a form reset resets that too, and WebKit then drops the text node that Svelte updates. -->
<form>
	{#each starts as start, index (index)}
		<p>
			<label>
				<Switch
					name={`s${index}`}
					defaultChecked={start.defaultChecked}
					required
					bind:checked={current[index]}
					oncheckedchange={(checked) => (calls += `${checked} `)}
				/>
				<samp>{current[index]}</samp>
			</label>
			<button type="button" onclick={() => (current[index] = !current[index])}>Set</button>
		</p>
	{/each}
	<button type="reset">Reset</button>
</form>
<p data-testid="calls">{calls}</p>
