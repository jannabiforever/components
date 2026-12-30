<script lang="ts">
	import { Icon } from '#lib/icon/index.js';
	import {
		Marker,
		MarkerButton,
		MarkerContent,
		MarkerIcon,
		MarkerLink,
		type MarkerVariant
	} from '#lib/marker/index.js';
	import { VisuallyHidden } from '#lib/visually-hidden/index.js';

	const variants = ['default', 'border', 'separator'] as const satisfies readonly MarkerVariant[];

	let files = $state(4);
</script>

<h1>Marker</h1>
<div class="themes">
	{#each ['light', 'dark'] as const as theme (theme)}
		<section data-theme={theme} data-testid={theme}>
			<h2>Variants</h2>
			{#each variants as variant (variant)}
				<Marker {variant} data-testid={variant}>
					<MarkerIcon><Icon name="search" /></MarkerIcon>
					<MarkerContent>Explored 4 files</MarkerContent>
				</Marker>
			{/each}

			<h2>In a conversation</h2>
			<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
			<Marker variant="separator" data-testid="long">
				<MarkerContent>
					Conversation compacted, so that the earlier messages take up less room from here on
				</MarkerContent>
			</Marker>

			<h2>Status, read out when it changes</h2>
			<Marker role="status">
				<MarkerIcon><Icon name="ellipsis" /></MarkerIcon>
				<MarkerContent>Reading {files} files</MarkerContent>
			</Marker>

			<h2>Links and buttons</h2>
			{#each variants as variant (variant)}
				<MarkerLink {variant} href="#{variant}">
					<MarkerIcon><Icon name="arrow-right" /></MarkerIcon>
					<MarkerContent>View the {variant} change</MarkerContent>
				</MarkerLink>
				<MarkerButton {variant} onclick={() => files++}>
					<MarkerIcon><Icon name="plus" /></MarkerIcon>
					<MarkerContent>Read one more, {variant}</MarkerContent>
				</MarkerButton>
			{/each}
			<MarkerButton disabled><MarkerContent>Nothing to revert</MarkerContent></MarkerButton>

			<h2>Icon above the text</h2>
			<Marker style="flex-direction: column">
				<MarkerIcon><Icon name="check" /></MarkerIcon>
				<MarkerContent>Syncing completed</MarkerContent>
			</Marker>

			<h2>Icon only</h2>
			<Marker data-testid="icon-only">
				<MarkerIcon><Icon name="check" /></MarkerIcon>
				<VisuallyHidden>Synced</VisuallyHidden>
			</Marker>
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
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 4);
		box-sizing: border-box;
		width: 24rem;
		max-width: 100%;
		padding: calc(var(--ui-space) * 6);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-background);
		color: var(--ui-foreground);
	}
	h2 {
		margin: calc(var(--ui-space) * 4) 0 0;
		font-size: var(--ui-text-sm);
	}
</style>
