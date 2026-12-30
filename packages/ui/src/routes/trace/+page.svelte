<script lang="ts">
	import { Icon, IconFrame } from '#lib/icon/index.js';
	import {
		Trace,
		TraceCollapsible,
		TraceDescription,
		TraceIcon,
		TraceLine,
		TraceTitle
	} from '#lib/trace/index.js';
	import { VisuallyHidden } from '#lib/visually-hidden/index.js';

	let running = $state(true);
	let choice: boolean | undefined = $state();
	let bound = $state(false);
	let log: string[] = $state([]);
	let dialog: HTMLDialogElement | undefined = $state();
</script>

{#snippet terminal()}
	<TraceIcon><IconFrame><path d="M5 7l5 5-5 5M12 18h7" /></IconFrame></TraceIcon>
{/snippet}
{#snippet circle()}<circle cx="12" cy="12" r="9" />{/snippet}

<h1>Trace</h1>
<div class="themes">
	{#each ['light', 'dark'] as const as theme (theme)}
		<section data-theme={theme} data-testid={theme}>
			<h2>Status</h2>
			<Trace data-testid="status">
				<TraceLine>
					<TraceIcon><Icon name="check" /></TraceIcon>
					<TraceTitle>Ran pnpm install</TraceTitle>
				</TraceLine>
				<TraceLine status="error">
					<TraceIcon>
						<IconFrame>{@render circle()}<path d="M12 8v4M12 16h.01" /></IconFrame>
					</TraceIcon>
					<TraceTitle>Failed to run pnpm lint</TraceTitle>
				</TraceLine>
				<TraceLine status="running">
					<TraceIcon><Icon name="ellipsis" /></TraceIcon>
					<TraceTitle>Running pnpm build</TraceTitle>
				</TraceLine>
				<TraceLine status="pending">
					<TraceIcon><IconFrame>{@render circle()}</IconFrame></TraceIcon>
					<TraceTitle>Run pnpm test</TraceTitle>
				</TraceLine>
			</Trace>

			<h2>Description</h2>
			<Trace>
				<TraceLine data-testid="long">
					{@render terminal()}
					<TraceTitle>Edited components/settings/notification-preferences.svelte</TraceTitle>
					<TraceDescription>+48 −12</TraceDescription>
				</TraceLine>
				<TraceLine>
					<TraceIcon><Icon name="search" /></TraceIcon>
					<TraceTitle>Searched for createContext</TraceTitle>
					<TraceDescription>8 results</TraceDescription>
				</TraceLine>
			</Trace>

			<h2>Rows that open, with rows inside</h2>
			<Trace>
				<TraceCollapsible open data-testid="outer">
					{#snippet line()}
						<TraceLine status="running"><TraceTitle>Looking into the slow deploy</TraceTitle></TraceLine>
					{/snippet}
					<Trace>
						<TraceCollapsible bind:open={bound} onopenchange={(open, cause) => log.push(`${open} ${cause}`)}>
							{#snippet line()}
								<TraceLine>
									{@render terminal()}
									<TraceTitle>Ran node --version</TraceTitle>
									<TraceDescription>1s</TraceDescription>
								</TraceLine>
							{/snippet}
							<code id="output-{theme}">v24.18.0</code>
						</TraceCollapsible>
						<TraceCollapsible>
							{#snippet line()}
								<TraceLine status="error">
									{@render terminal()}
									<TraceTitle>Failed to run pnpm build --filter=checkout --force</TraceTitle>
								</TraceLine>
							{/snippet}
							Exit code 1
						</TraceCollapsible>
						<TraceLine>
							<TraceIcon><Icon name="search" /></TraceIcon>
							<TraceTitle>Read the last twelve deploys</TraceTitle>
						</TraceLine>
					</Trace>
				</TraceCollapsible>
			</Trace>

			<h2>Links and dialogs</h2>
			<Trace>
				<a href="#sources" target="_blank">
					<TraceLine>
						<TraceTitle>
							Svelte docs<VisuallyHidden>&nbsp;(opens in a new tab)</VisuallyHidden>
						</TraceTitle>
						<TraceIcon><IconFrame><path d="M7 17L17 7M8 7h9v9" /></IconFrame></TraceIcon>
					</TraceLine>
				</a>
				<button type="button" onclick={() => dialog?.showModal()}>
					<TraceLine>
						<TraceIcon><Icon name="plus" /></TraceIcon>
						<TraceTitle>Added lib/redirect.ts</TraceTitle>
						<TraceDescription>+7 −0</TraceDescription>
					</TraceLine>
				</button>
				<button type="button" disabled>
					<TraceLine><TraceTitle>Nothing to revert</TraceTitle></TraceLine>
				</button>
			</Trace>
		</section>
	{/each}
</div>

<h2>Open while it runs, until the reader chooses</h2>
<Trace data-testid="stream">
	<TraceCollapsible open={choice ?? running} onopenchange={(open) => (choice = open)}>
		{#snippet line()}
			<TraceLine status={running ? 'running' : undefined}>
				<TraceTitle>{running ? 'Thinking' : 'Thought for 4s'}</TraceTitle>
			</TraceLine>
		{/snippet}
		I should check what the last commit changed.
	</TraceCollapsible>
</Trace>
<p><button onclick={() => (running = !running)}>{running ? 'Finish' : 'Run again'}</button></p>
<p>
	<button onclick={() => (bound = !bound)}>Toggle from the app</button>
	<a href="#output-light">To the output</a>
</p>
<ol data-testid="log">
	{#each log as entry, i (i)}<li>{entry}</li>{/each}
</ol>

<div dir="rtl" data-testid="rtl">
	<Trace>
		<TraceCollapsible>
			{#snippet line()}<TraceLine><TraceTitle>قرأ الملفات</TraceTitle></TraceLine>{/snippet}
			أربعة ملفات
		</TraceCollapsible>
	</Trace>
</div>

<dialog bind:this={dialog} aria-label="Diff">
	<form method="dialog"><button>Close</button></form>
</dialog>

<style>
	.themes {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 6);
	}
	section {
		box-sizing: border-box;
		width: 26rem;
		max-width: 100%;
		padding: calc(var(--ui-space) * 6);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-background);
		color: var(--ui-foreground);
	}
	h2 {
		margin: calc(var(--ui-space) * 6) 0 calc(var(--ui-space) * 3);
		font-size: var(--ui-text-sm);
	}
	section > h2:first-child {
		margin-top: 0;
	}
	code {
		font-family: var(--ui-font-mono);
	}
</style>
