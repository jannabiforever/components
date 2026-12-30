<script lang="ts">
	import { Badge, BadgeLink, type BadgeLinkVariant, type BadgeVariant } from '#lib/badge/index.js';
	import { Icon } from '#lib/icon/index.js';

	const variants = [
		'default',
		'secondary',
		'destructive',
		'outline',
		'ghost'
	] as const satisfies readonly BadgeVariant[];
	const linkVariants = [...variants, 'link'] as const satisfies readonly BadgeLinkVariant[];
</script>

<h1>Badge</h1>
<div class="themes">
	{#each ['light', 'dark'] as const as theme (theme)}
		<section data-theme={theme}>
			<h2>Variants</h2>
			<p>
				{#each variants as variant (variant)}<Badge {variant}>{variant}</Badge>{/each}
			</p>

			<h2>Links</h2>
			<p>
				{#each linkVariants as variant (variant)}
					<BadgeLink {variant} href="#{variant}">{variant}</BadgeLink>
				{/each}
			</p>

			<h2>With an icon</h2>
			<p>
				<Badge variant="secondary"><Icon name="check" />Verified</Badge>
				<BadgeLink variant="outline" href="#more">Read more<Icon name="arrow-right" /></BadgeLink>
			</p>

			<h2>Your own colours</h2>
			<p>
				<Badge style="background-color: oklch(0.93 0.05 150); color: oklch(0.35 0.1 150)">Active</Badge>
			</p>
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
	h2 {
		font-size: var(--ui-text-sm);
	}
	p {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 2);
	}
</style>
