<script lang="ts">
	import { Skeleton } from '#lib/skeleton/index.js';

	let loading = $state(true);
</script>

<h1>Skeleton</h1>

<h2>Profile</h2>
<!-- Outside the busy region: screen readers may hold back updates inside it. -->
<p role="status">{loading ? 'Loading profile…' : 'Profile loaded'}</p>
<section class="profile" aria-label="Profile" aria-busy={loading}>
	{#if loading}
		<Skeleton style="flex: none; width: 3rem; height: 3rem; border-radius: 50%" data-testid="avatar" />
		<div class="lines">
			<Skeleton style="width: 15rem; height: 1rem" />
			<Skeleton style="width: 12rem; height: 1rem" />
		</div>
	{:else}
		<div class="avatar" aria-hidden="true">AL</div>
		<div class="lines">
			<strong>Ada Lovelace</strong>
			<span>Wrote the first program</span>
		</div>
	{/if}
</section>
<button type="button" onclick={() => (loading = !loading)}>{loading ? 'Finish loading' : 'Load again'}</button>

<h2>Card</h2>
<section class="card" aria-label="Article" aria-busy="true">
	<Skeleton style="width: 66%; height: 1rem" />
	<Skeleton style="width: 50%; height: 1rem" />
	<Skeleton style="aspect-ratio: 16 / 9" data-testid="image" />
</section>

<h2>Inside a paragraph</h2>
<p class="text" aria-busy="true">
	<Skeleton style="height: 1rem" />
	<Skeleton style="height: 1rem" />
	<Skeleton style="width: 75%; height: 1rem" />
</p>

<style>
	h2 {
		font-size: var(--ui-text-md);
	}
	.profile {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 4);
		margin-bottom: calc(var(--ui-space) * 4);
	}
	.avatar {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		background: var(--ui-muted);
	}
	.lines,
	.text,
	.card {
		display: grid;
		gap: calc(var(--ui-space) * 2);
	}
	.text,
	.card {
		max-width: 20rem;
	}
	.card {
		padding: calc(var(--ui-space) * 6);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-xl);
		background: var(--ui-card);
	}
</style>
