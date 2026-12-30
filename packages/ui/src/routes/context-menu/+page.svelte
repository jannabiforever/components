<script lang="ts">
	import {
		ContextMenu,
		ContextMenuCheckboxItem,
		ContextMenuContent,
		ContextMenuCustomTrigger,
		ContextMenuItem,
		ContextMenuLabel,
		ContextMenuRadioGroup,
		ContextMenuSeparator,
		ContextMenuShortcut,
		ContextMenuSub,
		ContextMenuSubContent,
		ContextMenuSubTrigger,
		ContextMenuTrigger
	} from '#lib/context-menu/index.js';

	const people = ['pedro', 'colm'] as const;
	const names = { pedro: 'Pedro Duarte', colm: 'Colm Tuite' };
	let person = $state<(typeof people)[number]>('pedro');
	let bookmarks = $state(true);
	let urls = $state(false);
	let log = $state<string[]>([]);
	let clicks = $state(0);
</script>

<h1>Context menu</h1>

<div class="areas">
	<ContextMenu onopenchange={(open) => log.push(open ? 'open' : 'closed')}>
		<ContextMenuTrigger class="area" data-testid="page">
			<span>Right click, or press and hold</span>
			<button onclick={() => clicks++}>Clicked {clicks}</button>
		</ContextMenuTrigger>
		<ContextMenuContent aria-label="Page">
			<ContextMenuItem onselect={() => log.push('back')}>
				Back <ContextMenuShortcut>⌘[</ContextMenuShortcut>
			</ContextMenuItem>
			<ContextMenuItem disabled>
				Forward <ContextMenuShortcut>⌘]</ContextMenuShortcut>
			</ContextMenuItem>
			<ContextMenuItem onselect={() => log.push('reload')}>
				Reload <ContextMenuShortcut>⌘R</ContextMenuShortcut>
			</ContextMenuItem>
			<ContextMenuSub>
				<ContextMenuSubTrigger>More tools</ContextMenuSubTrigger>
				<ContextMenuSubContent>
					<ContextMenuItem onselect={() => log.push('save')}>Save page…</ContextMenuItem>
					<ContextMenuItem>Name window…</ContextMenuItem>
					<ContextMenuSeparator />
					<ContextMenuItem variant="destructive">Clear data</ContextMenuItem>
				</ContextMenuSubContent>
			</ContextMenuSub>
			<ContextMenuSeparator />
			<ContextMenuCheckboxItem bind:checked={bookmarks}>Show bookmarks</ContextMenuCheckboxItem>
			<ContextMenuCheckboxItem bind:checked={urls}>Show full URLs</ContextMenuCheckboxItem>
			<ContextMenuSeparator />
			<ContextMenuRadioGroup options={people} bind:value={person}>
				{#snippet label()}<ContextMenuLabel>People</ContextMenuLabel>{/snippet}
				{#snippet children(option)}{names[option]}{/snippet}
			</ContextMenuRadioGroup>
		</ContextMenuContent>
	</ContextMenu>

	<ContextMenu>
		<ContextMenuTrigger class="area" data-testid="folder">
			<span>A folder, with a menu of its own</span>
			{#each ['Notes.txt', 'Photo.png'] as file, i (file)}
				<ContextMenu disabled={i === 1}>
					<ContextMenuCustomTrigger>
						{#snippet children(props)}<button {...props}>{file}</button>{/snippet}
					</ContextMenuCustomTrigger>
					<ContextMenuContent aria-label={file}>
						<ContextMenuItem>Rename</ContextMenuItem>
					</ContextMenuContent>
				</ContextMenu>
			{/each}
		</ContextMenuTrigger>
		<ContextMenuContent aria-label="Folder">
			<ContextMenuItem>New file</ContextMenuItem>
		</ContextMenuContent>
	</ContextMenu>

	<ContextMenu disabled>
		<ContextMenuTrigger class="area" data-testid="disabled">Disabled</ContextMenuTrigger>
		<ContextMenuContent aria-label="Disabled"><ContextMenuItem>Never</ContextMenuItem></ContextMenuContent>
	</ContextMenu>

	<div dir="rtl">
		<ContextMenu>
			<ContextMenuTrigger class="area" data-testid="rtl"><button>قائمة</button></ContextMenuTrigger>
			<ContextMenuContent aria-label="قائمة">
				<ContextMenuItem>واحد</ContextMenuItem>
				<ContextMenuSub>
					<ContextMenuSubTrigger>اثنان</ContextMenuSubTrigger>
					<ContextMenuSubContent><ContextMenuItem>ثلاثة</ContextMenuItem></ContextMenuSubContent>
				</ContextMenuSub>
			</ContextMenuContent>
		</ContextMenu>
	</div>
</div>

<p data-testid="log">{log.join(',')}</p>
<p data-testid="view">{bookmarks} {urls} {person}</p>

<style>
	.areas {
		display: grid;
		grid-template-columns: repeat(2, 20rem);
		gap: calc(var(--ui-space) * 4);
		margin-top: calc(var(--ui-space) * 4);
	}
	.areas :global(.area) {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: calc(var(--ui-space) * 2);
		height: 11rem;
		border: 1px dashed var(--ui-border);
		border-radius: var(--ui-radius-lg);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
	}
	.areas button {
		height: var(--ui-control-md);
		padding: 0 calc(var(--ui-space) * 4);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: var(--ui-foreground);
		font: inherit;
	}
	.areas button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.areas button[data-context-menu='open'] {
		background: var(--ui-accent);
	}
</style>
