<script lang="ts">
	import { Toggle } from '#lib/toggle/index.js';

	let bold = $state(false);
	let locked = $state(false);
	let disabled = $state(false);
	let log: string[] = $state([]);
</script>

<h1>Toggle</h1>

<Toggle bind:on={bold} {disabled} onpress={({ input }) => log.push(`${input} ${bold}`)}>Bold</Toggle>
<Toggle on>Starts on</Toggle>
<Toggle bind:on={() => locked, () => log.push('refused')}>Locked</Toggle>
<label><input type="checkbox" bind:checked={disabled} /> Disable Bold</label>
<button onclick={() => (bold = true)}>Turn Bold on</button>

<form onsubmit={(event) => { event.preventDefault(); log.push('submit'); }}>
	<Toggle>In a form</Toggle>
</form>

<p>Bold: <output aria-label="Bold value">{bold}</output></p>
<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>
