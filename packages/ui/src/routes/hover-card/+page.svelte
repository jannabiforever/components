<script lang="ts">
	import { HoverCardContent, useHoverCard } from '#lib/hover-card/index.js';
	import { TooltipContent, useTooltip } from '#lib/tooltip/index.js';

	const svelte = useHoverCard();
	const quick = useHoverCard({ openDelay: 0 });
	const follow = useTooltip();
</script>

<h1>Hover card</h1>
<p>
	This library is built with <a href="#svelte" {@attach svelte.trigger}>@svelte</a>, and tested with
	<a href="#playwright" {@attach quick.trigger}>@playwright</a>.
</p>

<!-- After the paragraph, because a `<p>` cannot hold a `<div>`. -->
<HoverCardContent of={svelte} aria-label="About @svelte" align="start">
	<div class="profile">
		<span class="picture" aria-hidden="true">S</span>
		<div>
			<strong>@svelte</strong>
			<p>Web development for the rest of us.</p>
			<p class="muted">Joined November 2016</p>
			<button {@attach follow.trigger}>Follow</button>
		</div>
	</div>
	<TooltipContent of={follow} side="right">See its posts first</TooltipContent>
</HoverCardContent>
<HoverCardContent of={quick} aria-label="About @playwright" side="right">
	One test, three browsers.
</HoverCardContent>

<style>
	a {
		color: inherit;
		font-weight: 500;
		text-underline-offset: 4px;
	}
	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.profile {
		display: flex;
		gap: calc(var(--ui-space) * 3);
	}
	.profile p {
		margin: 0;
	}
	.picture {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--ui-radius-full);
		background: var(--ui-muted);
		font-weight: 500;
	}
	.profile .muted {
		margin-block: calc(var(--ui-space) * 1) calc(var(--ui-space) * 3);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
	}
	button {
		height: var(--ui-control-sm);
		padding-inline: calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: inherit;
		font: inherit;
	}
</style>
