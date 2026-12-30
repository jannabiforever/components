<script lang="ts">
	import { createOpenDelay, createOpenDelayGroup } from '#lib/open-delay/index.js';

	let removed = $state(false);
	let closeDelay = $state(300);
	const group = createOpenDelayGroup({ skipDelayFor: 300 });
	const one = createOpenDelay({
		openDelay: 400,
		get closeDelay() {
			return closeDelay;
		},
		group
	});
	const two = createOpenDelay({ openDelay: 400, closeDelay: 300, group });
	const alone = createOpenDelay({ openDelay: 400, closeDelay: 300, group: null });
	const nested = createOpenDelay({ openDelay: 0, closeDelay: 300, group: null });
</script>

<h1>Open delay</h1>
<p>Each opens after 400 ms, and closes after 300 ms. One and Two are a group.</p>

<div class="row">
	{#if !removed}<button {@attach one.trigger}>One</button>{/if}
	<button {@attach one.trigger}>One again</button>
	<button {@attach two.trigger}>Two</button>
	<button {@attach alone.trigger}>Alone</button>
</div>

<!-- 20 pixels away from the triggers. -->
<div class="row popups">
	{#if one.isOpen}
		<div {@attach one.popup}>popup one <button>inside one</button></div>
	{/if}
	{#if two.isOpen}<div {@attach two.popup}>popup two</div>{/if}
	{#if alone.isOpen}
		<div {@attach alone.popup}>
			popup alone <button {@attach nested.trigger}>inside alone</button>
			{#if nested.isOpen}<div {@attach nested.popup}>popup nested</div>{/if}
		</div>
	{/if}
</div>

<p>
	<button onclick={one.open}>open()</button>
	<button onclick={one.close}>close()</button>
	<label><input type="checkbox" bind:checked={removed} /> Remove One</label>
	<label>Close delay <input type="number" bind:value={closeDelay} /></label>
</p>

<style>
	.row {
		display: flex;
		gap: 0.5rem;
	}
	.popups {
		margin-block: 20px;
		min-height: 80px;
	}
	.popups > div {
		border: 1px solid;
		padding: 0.5rem;
	}
</style>
