<script lang="ts">
	// Each folder in routes is listed here on its own.
	const demos = Object.keys(import.meta.glob('./*/+page.svelte')).map((path) => path.split('/')[1]);
</script>

<h1>Components</h1>
<ul>
	{#each demos as demo (demo)}<li><a href="/{demo}">{demo}</a></li>{/each}
</ul>

<style>
	a {
		color: inherit;
	}
</style>
