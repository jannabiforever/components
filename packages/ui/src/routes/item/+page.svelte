<script lang="ts">
	import { Icon } from '#lib/icon/index.js';
	import {
		Item,
		ItemActions,
		ItemContent,
		ItemDescription,
		ItemFooter,
		ItemGroup,
		ItemHeader,
		ItemLink,
		ItemMedia,
		ItemSeparator,
		ItemTitle
	} from '#lib/item/index.js';

	const cover = (color: string) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="${color}"/><path d="M0 9l5-5 4 4 2-2 5 3z" fill="#3f5f7f"/></svg>`
		)}`;

	const people = [
		{ name: 'Ada', email: 'ada@example.com' },
		{ name: 'Grace', email: 'grace@example.com' },
		{ name: 'Linus', email: 'linus@example.com' }
	];
	const songs = [
		{ title: 'Low tide', artist: 'The Harbour', length: '3:45', color: '#7c9cbf' },
		{ title: 'Paper lanterns', artist: 'Night Market', length: '4:05', color: '#bf8f7c' }
	];
</script>

<h1>Item</h1>
<div class="demos">
	<section>
		<h2>Variants</h2>
		{#each ['default', 'outline', 'muted'] as const as variant (variant)}
			<Item {variant} data-testid="variant-{variant}">
				<ItemMedia variant="icon"><Icon name="calendar" /></ItemMedia>
				<ItemContent>
					<ItemTitle>Variant {variant}</ItemTitle>
					<ItemDescription>A title, a description and an action.</ItemDescription>
				</ItemContent>
				<ItemActions><button type="button">Open</button></ItemActions>
			</Item>
		{/each}
	</section>

	<section>
		<h2>Sizes</h2>
		{#each ['default', 'sm', 'xs'] as const as size (size)}
			<Item variant="outline" {size} data-testid="size-{size}">
				<ItemMedia variant="image"><img src={cover('#7c9cbf')} alt="" /></ItemMedia>
				<ItemContent>
					<ItemTitle>Size {size}</ItemTitle>
					<ItemDescription>The image follows the size.</ItemDescription>
				</ItemContent>
			</Item>
		{/each}
	</section>

	<section>
		<h2 id="people">Group with lines</h2>
		<ItemGroup aria-labelledby="people">
			{#each people as { name, email }, index (name)}
				{#if index > 0}<ItemSeparator />{/if}
				<Item size="sm">
					<ItemMedia><span class="avatar" aria-hidden="true">{name[0]}</span></ItemMedia>
					<ItemContent>
						<ItemTitle><a href="#{name}">{name}</a></ItemTitle>
						<ItemDescription>{email}</ItemDescription>
					</ItemContent>
					<ItemActions><button type="button" aria-label="Invite {name}">Invite</button></ItemActions>
				</Item>
			{/each}
		</ItemGroup>
	</section>

	<section>
		<h2 id="songs">Group of links</h2>
		<ItemGroup aria-labelledby="songs">
			{#each songs as { title, artist, length, color } (title)}
				<ItemLink href="#song" variant="outline">
					<ItemMedia variant="image"><img src={cover(color)} alt="" /></ItemMedia>
					<ItemContent>
						<ItemTitle>{title}</ItemTitle>
						<ItemDescription>{artist}</ItemDescription>
					</ItemContent>
					<ItemContent><ItemDescription>{length}</ItemDescription></ItemContent>
				</ItemLink>
			{/each}
		</ItemGroup>
	</section>

	<section>
		<h2>Links</h2>
		<ItemLink href="#docs" data-testid="link">
			<ItemContent>
				<ItemTitle>Documentation</ItemTitle>
				<ItemDescription>The whole item is the link.</ItemDescription>
			</ItemContent>
			<ItemMedia variant="icon"><Icon name="chevron-right" /></ItemMedia>
		</ItemLink>
		<ItemLink href="#verified" variant="muted" size="sm">
			<ItemMedia variant="icon"><Icon name="check" /></ItemMedia>
			<ItemContent><ItemTitle>Your profile is verified.</ItemTitle></ItemContent>
			<ItemMedia variant="icon"><Icon name="chevron-right" /></ItemMedia>
		</ItemLink>
	</section>

	<section>
		<h2>Header and footer</h2>
		<ItemGroup style="display: grid; grid-template-columns: 1fr 1fr" data-testid="grid">
			<ItemLink href="#small" variant="outline">
				<ItemHeader><img class="cover" src={cover('#7c9cbf')} alt="" /></ItemHeader>
				<ItemContent>
					<ItemTitle>Small</ItemTitle>
					<ItemDescription>For everyday tasks.</ItemDescription>
				</ItemContent>
			</ItemLink>
			<Item variant="outline">
				<ItemHeader><img class="cover" src={cover('#bf8f7c')} alt="" /></ItemHeader>
				<ItemContent>
					<ItemTitle>Large</ItemTitle>
					<ItemDescription>For long and difficult tasks.</ItemDescription>
				</ItemContent>
				<ItemFooter><span>Beta</span><button type="button">Try</button></ItemFooter>
			</Item>
		</ItemGroup>
	</section>

	<section>
		<h2>Narrow</h2>
		<Item variant="outline" style="width: 14rem" data-testid="narrow">
			<ItemContent>
				<ItemTitle>averyveryverylongfilename-without-spaces.tar.gz</ItemTitle>
			</ItemContent>
			<ItemActions>
				<button type="button">Download</button><button type="button">Delete</button>
			</ItemActions>
		</Item>
	</section>

	<section>
		<h2>Right to left</h2>
		<Item variant="outline" dir="rtl" lang="ar" data-testid="rtl">
			<ItemMedia variant="icon"><Icon name="calendar" /></ItemMedia>
			<ItemContent>
				<ItemTitle>اجتماع الفريق</ItemTitle>
				<ItemDescription>غدًا في الساعة العاشرة.</ItemDescription>
			</ItemContent>
			<ItemActions><button type="button">فتح</button></ItemActions>
		</Item>
	</section>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(24rem, 100%), 1fr));
		align-items: start;
		gap: calc(var(--ui-space) * 8);
	}
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: calc(var(--ui-space) * 3);
	}
	h2 {
		margin: 0;
		font-size: var(--ui-text-md);
	}
	.avatar {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--ui-radius-full);
		background: var(--ui-muted);
	}
	.cover {
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--ui-radius-sm);
		object-fit: cover;
	}
</style>
