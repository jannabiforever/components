<script lang="ts">
	import { useCollapsible } from '#lib/collapsible/index.js';

	const id = $props.id();
	let log: string[] = $state([]);
	let locked = $state(true);
	const report = (name: string) => (open: boolean, cause: string) =>
		log.push(`${name} ${open ? 'open' : 'closed'} ${cause}`);

	const plain = useCollapsible(`${id}-plain`, { onopenchange: report('plain') });
	const started = useCollapsible(`${id}-started`, { open: true });
	const lockable = useCollapsible(`${id}-lockable`, {
		get disabled() {
			return locked;
		},
		onopenchange: report('lockable')
	});
</script>

<h1>Collapsible</h1>

<button {...plain.trigger}>plain</button>
<div {...plain.panel}>
	<p id="text-plain">Text of plain</p>
	<input aria-label="Field" />
</div>

<button {...started.trigger}>started</button>
<div {...started.panel}><p>Text of started</p></div>

<button {...lockable.trigger}>lockable</button>
<div {...lockable.panel}><p id="text-lockable">Text of lockable</p></div>

<p>
	<button onclick={() => (lockable.open = !lockable.open)}>Toggle from the app</button>
	<label><input type="checkbox" bind:checked={locked} /> Locked</label>
</p>
<p>
	<a href="#text-plain">To plain</a>
	<a href="#text-lockable">To lockable</a>
</p>

<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>
