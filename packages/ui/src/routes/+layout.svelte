<script lang="ts">
	import '#lib/tokens.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Tests wait for this: until the page hydrates, a click on it does nothing.
	$effect(() => {
		document.documentElement.dataset.hydrated = '';
	});

	const themes = ['system', 'light', 'dark'] as const;

	// Not an effect: that would clear data-theme when the page hydrates.
	function setTheme(theme: string) {
		if (theme === 'system') delete document.documentElement.dataset.theme;
		else document.documentElement.dataset.theme = theme;
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header>
	<a href="/">Components</a>
	<label>
		Theme
		<select onchange={(event) => setTheme(event.currentTarget.value)}>
			{#each themes as value (value)}<option>{value}</option>{/each}
		</select>
	</label>
</header>

<main>{@render children()}</main>

<style>
	:global(body) {
		margin: 0;
		background: var(--ui-background);
		color: var(--ui-foreground);
		font-family: system-ui, sans-serif;
	}
	header {
		display: flex;
		justify-content: space-between;
		padding: calc(var(--ui-space) * 4);
		border-bottom: 1px solid var(--ui-border);
	}
	a {
		color: inherit;
	}
	main {
		padding: calc(var(--ui-space) * 6);
	}
</style>
