<script lang="ts">
	import { AspectRatio } from '#lib/aspect-ratio/index.js';

	// Taller than every box below, so a box that grew to fit it would show.
	const photo =
		'data:image/svg+xml,' +
		encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 900" width="300" height="900">
				<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#1e3a8a"/><stop offset="1" stop-color="#fdba74"/></linearGradient></defs>
				<rect width="300" height="900" fill="url(#sky)"/>
				<circle cx="210" cy="420" r="28" fill="#fef3c7"/>
				<path d="M0 520 90 410 170 500 230 440 300 520V900H0Z" fill="#334155"/>
			</svg>`
		);

	const examples = [
		{ name: 'landscape', label: '16 / 9', ratio: 16 / 9 },
		{ name: 'square', label: '1 / 1', ratio: 1 },
		{ name: 'portrait', label: '9 / 16', ratio: 9 / 16 }
	];

	let ratio = $state(16 / 9);
</script>

<svelte:head><title>Aspect Ratio</title></svelte:head>

<main>
	<h1>Aspect Ratio</h1>

	<div class="examples">
		{#each examples as { name, label, ratio } (name)}
			<figure>
				<AspectRatio {ratio} data-testid={name}>
					<img src={photo} alt="Mountains at dusk" />
				</AspectRatio>
				<figcaption>{label}</figcaption>
			</figure>
		{/each}
	</div>

	<h2>Changing ratio</h2>
	<label>
		Ratio: {ratio.toFixed(2)}
		<input type="range" min="0.5" max="3" step="0.01" bind:value={ratio} />
	</label>
	<div class="narrow">
		<AspectRatio {ratio} data-testid="changing">
			<img src={photo} alt="Mountains at dusk" />
		</AspectRatio>
	</div>

	<h2>Taller content scrolls</h2>
	<div class="narrow">
		<AspectRatio
			ratio={2}
			data-testid="tall"
			role="region"
			aria-label="Long text"
			tabindex={0}
			style="overflow: auto"
		>
			<div style="height: 600px">The box keeps 2 / 1 and this content scrolls.</div>
		</AspectRatio>
	</div>

	<h2>Beside something taller</h2>
	<div class="row">
		<AspectRatio ratio={2} data-testid="stretched">
			<img src={photo} alt="Mountains at dusk" />
		</AspectRatio>
		<p>This column is taller than the image, and the row stretches its items.</p>
	</div>
</main>

<style>
	main {
		max-width: 720px;
		margin: 0 auto;
		padding: 24px;
		font-family: system-ui, sans-serif;
	}

	.examples {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 16px;
	}

	figure {
		margin: 0;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 8px;
	}

	.narrow {
		width: 320px;
	}

	.row {
		display: flex;
		gap: 16px;
	}

	.row p {
		flex: none;
		width: 200px;
		height: 400px;
		margin: 0;
		background: #e2e8f0;
	}
</style>
