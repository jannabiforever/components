<script lang="ts">
	import {
		Attachment,
		AttachmentAction,
		AttachmentActions,
		AttachmentContent,
		AttachmentDescription,
		AttachmentGroup,
		AttachmentLinkTrigger,
		AttachmentMedia,
		AttachmentTitle,
		AttachmentTrigger,
		type AttachmentSize,
		type AttachmentState
	} from '#lib/attachment/index.js';
	import { Icon, IconFrame } from '#lib/icon/index.js';

	const states: { state: AttachmentState; text: string }[] = [
		{ state: 'idle', text: 'Ready to upload' },
		{ state: 'uploading', text: 'Uploading, 64%' },
		{ state: 'processing', text: 'Processing' },
		{ state: 'error', text: 'Upload failed. The file is larger than 10 MB.' },
		{ state: 'done', text: 'PDF, 2.4 MB' }
	];
	const sizes: AttachmentSize[] = ['default', 'sm', 'xs'];
	const names = ['one', 'two', 'three', 'four', 'five', 'six'];
	const image =
		'data:image/svg+xml,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#7dd3fc"/><circle cx="120" cy="25" r="12" fill="#fde047"/><path d="M0 90 60 30l50 60z" fill="#15803d"/></svg>'
		);

	let opened = $state(0);
	let removed = $state(0);
</script>

{#snippet file()}
	<IconFrame><path d="M14 2H6v20h12V6zM14 2v4h4" /></IconFrame>
{/snippet}

<div class="page">
	<h1>Attachment</h1>

	<h2>States</h2>
	<div class="stack">
		{#each states as { state, text } (state)}
			<Attachment {state} data-testid="state-{state}">
				<AttachmentMedia>{@render file()}</AttachmentMedia>
				<AttachmentContent>
					<AttachmentTitle>quarterly-report.pdf</AttachmentTitle>
					<AttachmentDescription>{text}</AttachmentDescription>
				</AttachmentContent>
				<AttachmentActions>
					<AttachmentAction aria-label="Remove {state} quarterly-report.pdf">
						<Icon name="x" />
					</AttachmentAction>
				</AttachmentActions>
			</Attachment>
		{/each}
	</div>

	<h2>Sizes</h2>
	<div class="stack">
		{#each sizes as size (size)}
			<Attachment {size}>
				<AttachmentMedia variant="image"><img src={image} alt="" /></AttachmentMedia>
				<AttachmentContent>
					<AttachmentTitle>a-very-long-file-name-that-does-not-fit.svg</AttachmentTitle>
					<AttachmentDescription>{size}</AttachmentDescription>
				</AttachmentContent>
			</Attachment>
		{/each}
	</div>

	<h2>Trigger</h2>
	<p>Opened <output data-testid="opened">{opened}</output>, removed <output data-testid="removed">{removed}</output></p>
	<div class="stack">
		<Attachment data-testid="trigger">
			<AttachmentMedia>{@render file()}</AttachmentMedia>
			<AttachmentContent>
				<AttachmentTitle>notes.txt</AttachmentTitle>
				<AttachmentDescription>Click anywhere to open</AttachmentDescription>
			</AttachmentContent>
			<AttachmentTrigger aria-label="Open notes.txt" onclick={() => opened++} />
			<AttachmentActions>
				<AttachmentAction aria-label="Remove notes.txt" onclick={() => removed++}>
					<Icon name="x" />
				</AttachmentAction>
			</AttachmentActions>
		</Attachment>
		<Attachment data-testid="link">
			<AttachmentMedia>{@render file()}</AttachmentMedia>
			<AttachmentContent>
				<AttachmentTitle>linked.txt</AttachmentTitle>
				<AttachmentDescription>A link</AttachmentDescription>
			</AttachmentContent>
			<AttachmentLinkTrigger href="#linked" aria-label="Open linked.txt" />
		</Attachment>
	</div>

	<h2>Group, keyboard: items</h2>
	<AttachmentGroup keyboard="items" data-testid="items">
		{#each names as name (name)}
			<Attachment orientation="vertical">
				<AttachmentMedia variant="image"><img src={image} alt="" /></AttachmentMedia>
				<AttachmentContent>
					<AttachmentTitle>{name}.svg</AttachmentTitle>
				</AttachmentContent>
				<AttachmentTrigger aria-label="Open {name}.svg" />
				<AttachmentActions>
					<AttachmentAction aria-label="Remove {name}.svg"><Icon name="x" /></AttachmentAction>
				</AttachmentActions>
			</Attachment>
		{/each}
	</AttachmentGroup>

	<h2>Group, keyboard: row</h2>
	<AttachmentGroup keyboard="row" aria-label="Files you can only look at" data-testid="row">
		{#each names as name (name)}
			<Attachment size="sm">
				<AttachmentMedia>{@render file()}</AttachmentMedia>
				<AttachmentContent>
					<AttachmentTitle>{name}.txt</AttachmentTitle>
				</AttachmentContent>
			</Attachment>
		{/each}
	</AttachmentGroup>
</div>

<style>
	.page {
		max-width: 40rem;
	}

	.stack {
		display: grid;
		gap: calc(var(--ui-space) * 3);
	}
</style>
