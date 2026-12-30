<script lang="ts">
	import {
		Empty,
		EmptyContent,
		EmptyDescription,
		EmptyHeader,
		EmptyMedia,
		EmptyTitle
	} from '#lib/empty/index.js';
	import { Icon, IconFrame } from '#lib/icon/index.js';
</script>

<h1>Empty</h1>

<div class="demo">
	<Empty data-testid="default">
		<EmptyHeader>
			<EmptyMedia variant="icon">
				<IconFrame><path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-8L10 4H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1z" /></IconFrame>
			</EmptyMedia>
			<EmptyTitle level={2}>No projects yet</EmptyTitle>
			<EmptyDescription>
				Create your first project to get started, or <a href="#import">import one</a>.
			</EmptyDescription>
		</EmptyHeader>
		<EmptyContent>
			<button type="button">Create project</button>
		</EmptyContent>
	</Empty>

	<Empty variant="outline" data-testid="outline">
		<EmptyHeader>
			<EmptyMedia variant="icon"><Icon name="plus" /></EmptyMedia>
			<EmptyTitle>No files</EmptyTitle>
			<EmptyDescription>Upload a file to see it here.</EmptyDescription>
		</EmptyHeader>
	</Empty>

	<Empty variant="muted" data-testid="muted">
		<EmptyHeader>
			<EmptyMedia variant="icon"><Icon name="search" /></EmptyMedia>
			<EmptyTitle>No results</EmptyTitle>
			<EmptyDescription>Try a different word.</EmptyDescription>
		</EmptyHeader>
		<EmptyContent>
			<input type="search" aria-label="Search" />
		</EmptyContent>
	</Empty>

	<Empty data-testid="media">
		<EmptyHeader>
			<EmptyMedia><span class="avatar">JK</span></EmptyMedia>
			<EmptyTitle>User offline</EmptyTitle>
			<EmptyDescription>Leave a message for later.</EmptyDescription>
		</EmptyHeader>
	</Empty>
</div>

<style>
	.demo {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		max-inline-size: 40rem;
	}
	.avatar {
		display: grid;
		place-items: center;
		inline-size: calc(var(--ui-space) * 12);
		block-size: calc(var(--ui-space) * 12);
		border-radius: var(--ui-radius-full);
		background: var(--ui-muted);
	}
</style>
