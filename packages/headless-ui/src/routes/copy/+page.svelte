<script lang="ts">
	import { createCopy } from '#lib/copy/index.js';

	const clipboard = createCopy({ showFor: 400 });
	let text = $state('first');
</script>

<h1>Copy</h1>
<label>Text <input bind:value={text} /></label>
<button type="button" onclick={() => clipboard.copy(text)}>Copy</button>
<p data-testid="state">
	{clipboard.state.name}
	{clipboard.state.name === 'failed' ? clipboard.state.cause : ''}
</p>
