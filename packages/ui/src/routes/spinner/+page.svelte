<script lang="ts">
	import { Spinner } from '#lib/spinner/index.js';
</script>

<h1>Spinner</h1>

<h2>On its own</h2>
<p><Spinner label="Loading messages" /></p>

<h2>Beside text that already says it</h2>
<p data-testid="beside-text"><Spinner label={null} /> Saving…</p>

<h2>Size and colour follow the text</h2>
<p class="row">
	<Spinner label={null} style="font-size: var(--ui-text-xs)" />
	<Spinner label={null} style="font-size: var(--ui-text-md)" />
	<Spinner label={null} data-testid="large" style="font-size: 2rem; color: var(--ui-muted-foreground)" />
	<Spinner label={null} style="font-size: 3rem; color: var(--ui-destructive)" />
</p>

<h2>In a disabled button</h2>
<button type="button" disabled><Spinner label={null} /> Processing</button>

<style>
	h2 {
		font-size: var(--ui-text-md);
	}
	.row {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 4);
	}
</style>
