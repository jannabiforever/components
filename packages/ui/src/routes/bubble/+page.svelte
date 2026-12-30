<script lang="ts">
	import {
		Bubble,
		BubbleButton,
		BubbleContent,
		BubbleGroup,
		BubbleLink,
		BubbleReactions,
		bubbleVariants
	} from '#lib/bubble/index.js';

	let liked = $state(false);
	let replies = $state(0);
</script>

<svelte:head><title>Bubble</title></svelte:head>

<div class="page">
	<h1>Bubble</h1>

	<section data-testid="variants">
		<h2>Variants</h2>
		{#each bubbleVariants as variant (variant)}
			<Bubble {variant}>
				<BubbleContent>
					{variant}: I checked the registry output and removed the stale route.
				</BubbleContent>
			</Bubble>
		{/each}
	</section>

	<section data-testid="alignment">
		<h2>Alignment and groups</h2>
		<BubbleGroup>
			<Bubble variant="secondary"><BubbleContent>Is it ready?</BubbleContent></Bubble>
			<Bubble variant="secondary">
				<BubbleContent>averyveryverylongwordthathasnospaces{'x'.repeat(120)}</BubbleContent>
			</Bubble>
		</BubbleGroup>
		<Bubble align="end"><BubbleContent>Yes, just merged.</BubbleContent></Bubble>
	</section>

	<section data-testid="interactive">
		<h2>Links and buttons</h2>
		{#each bubbleVariants as variant (variant)}
			<Bubble {variant}>
				<BubbleButton onclick={() => replies++}>Reply as {variant}</BubbleButton>
			</Bubble>
		{/each}
		<Bubble variant="muted"><BubbleLink href="#reply">Open the thread</BubbleLink></Bubble>
		<Bubble variant="muted"><BubbleButton disabled>Not available</BubbleButton></Bubble>
		<output>{replies}</output>
	</section>

	<section class="roomy" data-testid="reactions">
		<h2>Reactions</h2>
		<Bubble variant="secondary">
			<BubbleContent>The release went out this morning.</BubbleContent>
			<BubbleReactions kind="summary" label="Reactions: thumbs up, fire, and 8 more">
				<span>👍</span><span>🔥</span><span>+8</span>
			</BubbleReactions>
		</Bubble>
		<Bubble align="end">
			<BubbleContent>Nice, thank you for the quick turnaround.</BubbleContent>
			<BubbleReactions kind="controls" label="React" side="top" align="start">
				<button aria-label="Like" aria-pressed={liked} onclick={() => (liked = !liked)}>
					{liked ? '♥' : '♡'}
				</button>
			</BubbleReactions>
		</Bubble>
	</section>
</div>

<style>
	.page {
		max-width: 32rem;
		margin: 0 auto;
		padding-bottom: calc(var(--ui-space) * 8);
	}

	h2 {
		margin: calc(var(--ui-space) * 6) 0 0;
		font-size: var(--ui-text-md);
	}

	section {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 3);
	}

	.roomy {
		gap: calc(var(--ui-space) * 8);
	}

	button {
		padding: calc(var(--ui-space) * 0.5) calc(var(--ui-space) * 2);
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
	}
</style>
