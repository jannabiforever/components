<script lang="ts">
	import { ScrollArea, type ScrollAreaBars } from '#lib/scroll-area/index.js';

	const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`);
	const hues = [20, 65, 110, 155, 200, 245, 290, 335];
	const modes: ScrollAreaBars[] = ['auto', 'always', 'hover', 'scroll'];

	let count = $state(20);
	let tall = $state(false);
	let scrollTop = $state(0);
</script>

{#snippet list(items: string[])}
	<ul>
		{#each items as item (item)}<li>{item}</li>{/each}
	</ul>
{/snippet}

{#snippet pictures()}
	<div class="pictures">
		{#each hues as hue, index (hue)}
			<figure>
				<div class="picture" style:background="oklch(0.75 0.1 {hue})"></div>
				<figcaption>Picture {index + 1}</figcaption>
			</figure>
		{/each}
	</div>
{/snippet}

<h1>Scroll area</h1>

<div class="row">
	<section>
		<h2 id="tags-title">Tags</h2>
		<ScrollArea class="box" aria-labelledby="tags-title">{@render list(tags)}</ScrollArea>
	</section>

	<section>
		<h2>Horizontal</h2>
		<ScrollArea class="wide" aria-label="Pictures" orientation="horizontal">
			{@render pictures()}
		</ScrollArea>
	</section>

	<section>
		<h2>Both</h2>
		<ScrollArea
			class="box"
			aria-label="Multiplication table"
			orientation="both"
			onscroll={(event) => (scrollTop = event.currentTarget.scrollTop)}
		>
			<table>
				<tbody>
					{#each { length: 20 }, row (row)}
						<tr>
							{#each { length: 20 }, column (column)}<td>{(row + 1) * (column + 1)}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</ScrollArea>
		<p>Scrolled down <output>{Math.round(scrollTop)}</output>px</p>
	</section>
</div>

<h2>When the bars show</h2>
<div class="row">
	{#each modes as mode (mode)}
		<section>
			<h3>{mode}</h3>
			<ScrollArea class="small" aria-label="Bars: {mode}" bars={mode}>
				{@render list(tags.slice(0, 20))}
			</ScrollArea>
		</section>
	{/each}
	<section>
		<h3>always, content fits</h3>
		<ScrollArea class="small" aria-label="Always, fits" bars="always" orientation="both">
			{@render list(tags.slice(0, 2))}
		</ScrollArea>
	</section>
</div>

<h2>Changing size</h2>
<p>
	<button type="button" onclick={() => (count = count === 20 ? 2 : 20)}>Change content</button>
	<button type="button" onclick={() => (tall = !tall)}>Change height</button>
</p>
<ScrollArea class={['small', { tall }]} aria-label="Changing">
	{@render list(tags.slice(0, count))}
</ScrollArea>

<h2>Only a max-height</h2>
<ScrollArea class="max" aria-label="Max height">{@render list(tags)}</ScrollArea>

<h2>One inside another</h2>
<ScrollArea class="box" aria-label="Outer">
	<div class="nested">
		<p>The outer area.</p>
		<ScrollArea class="small" aria-label="Inner">{@render list(tags.slice(0, 20))}</ScrollArea>
		{@render list(tags.slice(0, 20))}
	</div>
</ScrollArea>

<h2>Right to left</h2>
<ScrollArea class="box rtl" aria-label="Right to left" orientation="both" dir="rtl">
	{@render pictures()}
	{@render pictures()}
</ScrollArea>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 8);
	}
	h2 {
		font-size: var(--ui-text-lg);
	}
	h3 {
		font-size: var(--ui-text-sm);
	}
	:global(.box, .wide, .small, .max) {
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
	}
	:global(.box) {
		width: 16rem;
		height: 18rem;
	}
	:global(.wide) {
		width: 24rem;
		max-width: 100%;
	}
	:global(.small) {
		width: 12rem;
		height: 10rem;
	}
	:global(.small.tall) {
		height: 60rem;
	}
	:global(.max) {
		width: 12rem;
		max-height: 10rem;
	}
	ul {
		margin: 0;
		padding: 0 calc(var(--ui-space) * 4);
		list-style: none;
		font-size: var(--ui-text-sm);
	}
	li {
		padding-block: calc(var(--ui-space) * 2);
	}
	li + li {
		border-top: 1px solid var(--ui-border);
	}
	.pictures {
		display: flex;
		gap: calc(var(--ui-space) * 4);
		width: max-content;
		padding: calc(var(--ui-space) * 4);
	}
	figure {
		margin: 0;
	}
	.picture {
		width: 9rem;
		height: 12rem;
		border-radius: var(--ui-radius-md);
	}
	figcaption {
		padding-top: calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
	}
	td {
		min-width: 2.5rem;
		padding: calc(var(--ui-space) * 2);
		font-size: var(--ui-text-sm);
		text-align: end;
	}
	.nested {
		padding: calc(var(--ui-space) * 4);
	}
</style>
