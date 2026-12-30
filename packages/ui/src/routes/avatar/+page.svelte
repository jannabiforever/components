<script lang="ts">
	import { Avatar, AvatarBadge, AvatarGroup, AvatarGroupCount } from '#lib/avatar/index.js';
	import { Icon } from '#lib/icon/index.js';

	const face = (hue: number) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="hsl(${hue} 60% 75%)"/><circle cx="20" cy="16" r="7" fill="hsl(${hue} 45% 35%)"/><circle cx="20" cy="40" r="14" fill="hsl(${hue} 45% 35%)"/></svg>`
		)}`;
	const sizes = ['sm', 'default', 'lg'] as const;
</script>

{#snippet online()}<AvatarBadge label="Online" class="online" />{/snippet}
{#snippet add()}<AvatarBadge label="New"><Icon name="plus" /></AvatarBadge>{/snippet}

<h1>Avatar</h1>

<h2>Picture, no picture, failed picture</h2>
<div class="row">
	<Avatar src={face(210)} alt="Ada" fallback="AL" />
	<Avatar alt="Grace" fallback="GH" />
	<Avatar src="/avatar-test/missing.png" alt="Jungin" fallback="정인" />
</div>

<h2>Sizes, with a badge</h2>
<div class="row">
	{#each sizes as size (size)}
		<Avatar src={face(280)} alt="Ada, {size}" fallback="AL" {size} badge={online} />
	{/each}
	{#each sizes as size (size)}
		<Avatar alt="Grace, {size}" fallback="GH" {size} badge={add} />
	{/each}
</div>

<h2>Groups</h2>
{#each sizes as size (size)}
	<div class="row">
		<AvatarGroup label="Reviewers, {size}" {size}>
			<Avatar src={face(20)} alt="Ada" fallback="AL" />
			<Avatar src={face(140)} alt="Grace" fallback="GH" />
			<Avatar alt="Alan" fallback="AT" />
			<AvatarGroupCount>+3</AvatarGroupCount>
		</AvatarGroup>
		<AvatarGroup label="Members, {size}" {size}>
			<Avatar src={face(60)} alt="Ada" fallback="AL" />
			<Avatar alt="Alan" fallback="AT" />
			<AvatarGroupCount><Icon name="plus" /></AvatarGroupCount>
		</AvatarGroup>
	</div>
{/each}

<h2>Name next to it</h2>
<div class="row"><Avatar alt="" fallback="AL" /> Ada Lovelace</div>

<h2>Right to left</h2>
<div class="row" dir="rtl">
	<AvatarGroup label="Right to left">
		<Avatar src={face(20)} alt="Ada" fallback="AL" badge={online} />
		<Avatar src={face(140)} alt="Grace" fallback="GH" badge={online} />
	</AvatarGroup>
</div>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-block: 0.75rem;
	}

	:global(.online) {
		background: light-dark(oklch(0.55 0.15 150), oklch(0.7 0.17 150));
	}
</style>
