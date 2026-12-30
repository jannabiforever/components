<script lang="ts">
	import { Progress } from '#lib/progress/index.js';

	let value = $state(40);
	let known = $state(true);
</script>

<h1>Progress</h1>

<h2>Known amount</h2>
<div class="stack">
	<div class="pair">
		<span id="upload-label">Uploading photos</span>
		<span class="muted">{known ? `${value}%` : 'Waiting'}</span>
	</div>
	<Progress value={known ? value : null} aria-labelledby="upload-label" />
	<label class="pair">Percent <input type="range" bind:value /></label>
	<label class="pair">Amount is known <input type="checkbox" bind:checked={known} /></label>
</div>

<h2>Unknown amount</h2>
<div class="stack">
	<Progress value={null} aria-label="Connecting" />
</div>

<h2>In words</h2>
<div class="stack">
	<div class="pair">
		<span id="files-label">Copying</span>
		<span class="muted">3 of 5 files</span>
	</div>
	<Progress value={60} aria-labelledby="files-label" aria-valuetext="3 of 5 files" />
</div>

<h2>Outside the range</h2>
<div class="stack">
	<Progress value={-20} aria-label="Below" />
	<Progress value={140} aria-label="Above" />
	<Progress value={NaN} aria-label="Not a number" />
</div>

<h2>Right to left</h2>
<div class="stack" dir="rtl">
	<Progress value={40} aria-label="تحميل" />
	<Progress value={null} aria-label="اتصال" />
</div>

<style>
	h2 {
		font-size: var(--ui-text-md);
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 3);
		max-width: 24rem;
	}
	.pair {
		display: flex;
		justify-content: space-between;
		font-size: var(--ui-text-sm);
	}
	.muted {
		color: var(--ui-muted-foreground);
	}
</style>
