<script lang="ts">
	import {
		Carousel,
		CarouselContent,
		CarouselItem,
		CarouselNext,
		CarouselPlayButton,
		CarouselPrevious,
		CarouselStatus
	} from '#lib/carousel/index.js';

	let index = $state(0);
	let names = $state(['1', '2', '3', '4', '5']);
	let shown = $state(1);
	let why = $state('');
	let clicks = $state(0);
</script>

{#snippet slides(count: number)}
	{#each { length: count }, at}
		<CarouselItem aria-label="{at + 1} of {count}"><div class="card">{at + 1}</div></CarouselItem>
	{/each}
{/snippet}

{#snippet buttons()}
	<CarouselPrevious label="Previous slide" />
	<CarouselNext label="Next slide" />
{/snippet}

<h1>Carousel</h1>

<section id="basic">
	<h2>Basic</h2>
	<Carousel label="Basic" bind:index>
		<CarouselContent>
			{#each names as name (name)}
				<CarouselItem aria-label="Slide {name}">
					<div class="card">
						{name}
						<a href="#slide-{name}" onclick={() => clicks++}>Link {name}</a>
					</div>
				</CarouselItem>
			{/each}
		</CarouselContent>
		{@render buttons()}
		<CarouselStatus>
			{#snippet children({ current, count })}Slide {current} of {count}{/snippet}
		</CarouselStatus>
	</Carousel>
	<label>Index <input type="number" bind:value={index} /></label>
	<button onclick={() => names.unshift(`new ${names.length}`)}>Add before</button>
	<button onclick={() => names.pop()}>Remove last</button>
	<output>{clicks} clicks</output>
</section>

<section id="sizes">
	<h2>Three in view</h2>
	<Carousel label="Three in view" perView={3} spacing={2}>
		<CarouselContent>{@render slides(5)}</CarouselContent>
		{@render buttons()}
		<CarouselStatus>
			{#snippet children({ current, count })}{current} / {count}{/snippet}
		</CarouselStatus>
	</Carousel>
</section>

<section id="center">
	<h2>Centered, wraps, far swipes, your own size</h2>
	<Carousel label="Centered" align="center" ends="wrap" fling="many">
		<CarouselContent>
			{#each { length: 6 }, at}
				<CarouselItem class="most"><div class="card">{at + 1}</div></CarouselItem>
			{/each}
		</CarouselContent>
		{@render buttons()}
	</Carousel>
</section>

<section id="vertical">
	<h2>Vertical</h2>
	<Carousel label="Vertical" orientation="vertical" perView={2} style="margin-block: 3rem">
		<CarouselContent style="block-size: 16rem">{@render slides(5)}</CarouselContent>
		{@render buttons()}
	</Carousel>
</section>

<section id="rtl" dir="rtl">
	<h2>Right to left</h2>
	<Carousel label="Right to left">
		<CarouselContent>{@render slides(4)}</CarouselContent>
		{@render buttons()}
		<CarouselStatus>
			{#snippet children({ current, count })}{current} / {count}{/snippet}
		</CarouselStatus>
	</Carousel>
</section>

<section id="autoplay">
	<h2>Autoplay</h2>
	<Carousel
		label="Autoplay"
		autoplay={600}
		bind:index={shown}
		onplayingchange={(_, reason) => (why = reason)}
	>
		<CarouselContent>{@render slides(4)}</CarouselContent>
		{@render buttons()}
		<CarouselPlayButton playLabel="Play" pauseLabel="Pause" />
	</Carousel>
	<output>{shown} {why}</output>
</section>

<style>
	section {
		max-inline-size: 20rem;
		margin: calc(var(--ui-space) * 8) auto;
	}
	.card {
		display: grid;
		place-content: center;
		justify-items: center;
		box-sizing: border-box;
		block-size: 100%;
		min-block-size: calc(var(--ui-space) * 30);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-card);
		color: var(--ui-card-foreground);
		font-size: var(--ui-text-xl);
	}
	section :global(.most) {
		flex-basis: 70%;
	}
</style>
