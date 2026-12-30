<script lang="ts">
	const pairs = [
		['background', 'foreground'],
		['background', 'muted-foreground'],
		['card', 'card-foreground'],
		['popover', 'popover-foreground'],
		['primary', 'primary-foreground'],
		['secondary', 'secondary-foreground'],
		['muted', 'muted-foreground'],
		['accent', 'accent-foreground'],
		['destructive', 'destructive-foreground'],
		['background', 'destructive'],
		['sidebar', 'sidebar-foreground'],
		['sidebar-primary', 'sidebar-primary-foreground'],
		['sidebar-accent', 'sidebar-accent-foreground']
	] as const;
</script>

<h1>Tokens</h1>
<div class="themes">
	{#each ['light', 'dark'] as const as theme (theme)}
		<section data-theme={theme}>
			<h2>{theme}</h2>
			{#each pairs as [surface, text] (surface + text)}
				<p data-pair style="background: var(--ui-{surface}); color: var(--ui-{text})">
					{text} on {surface}
				</p>
			{/each}
			<div class="chart">
				{#each [1, 2, 3, 4, 5] as series (series)}
					<span style="background: var(--ui-chart-{series})"></span>
				{/each}
			</div>
			<p class="ring">ring</p>
		</section>
	{/each}
</div>

<style>
	.themes {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 6);
	}
	section {
		padding: calc(var(--ui-space) * 6);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-background);
		color: var(--ui-foreground);
	}
	p {
		padding: calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		font-size: var(--ui-text-sm);
	}
	.chart {
		display: flex;
		height: calc(var(--ui-space) * 10);
	}
	.chart span {
		flex: 1;
	}
	.ring {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
