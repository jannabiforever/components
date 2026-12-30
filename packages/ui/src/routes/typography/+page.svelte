<script lang="ts">
	import {
		Typography,
		TypographyExclude,
		TypographyScroll,
		type TypographyPreset
	} from '#lib/typography/index.js';

	const presets = ['default', 'chat', 'compact', 'reading'] as const satisfies TypographyPreset[];
	let preset = $state<TypographyPreset>('default');

	// Stands in for the output of a Markdown renderer.
	const rendered = `
<h1>The Joke Tax Chronicles</h1>
<p>Once upon a time, in a far-off land, there was a very lazy king who spent all day on his throne. One day his advisors came to him with <a href="#problem">a problem</a>: the kingdom was <strong>running out of money</strong>.</p>
<h2 id="problem">The King's Plan</h2>
<p>The king thought long and hard, and finally came up with <em>a brilliant plan</em>: he would tax the jokes in the kingdom.</p>
<blockquote><p>"After all," he said, "everyone enjoys a good joke, so it's only fair that they should pay for the privilege."</p></blockquote>
<h3>The Joke Tax</h3>
<p>The king's subjects were not amused. The rates were:</p>
<ul><li>1st level of puns: 5 gold coins</li><li>2nd level of jokes: 10 gold coins<ul><li>Knock-knock jokes: 12</li></ul></li><li>3rd level of one-liners: 20 gold coins</li></ul>
<ol type="a"><li>Tell a joke</li><li>Pay the tax</li></ol>
<h4>In code</h4>
<p>Call <code>tax(joke)</code> before you laugh.</p>
<pre><code>const tax = (joke) =&gt; joke.level * 5;</code></pre>
<table><thead><tr><th>Treasury</th><th align="right">Coins</th></tr></thead><tbody><tr><td>Empty</td><td align="right">0</td></tr><tr><td>Full</td><td align="right">1,000</td></tr></tbody></table>
<hr>
<p>The moral of the story is: never underestimate the power of a good laugh.</p>`;

	let streamed = $state(['<h2>Streaming</h2>', '<p>First paragraph.</p>']);
	const next = [
		'<ul><li>One</li></ul>',
		'<table><tbody><tr><td>Row</td></tr></tbody></table>',
		'<hr>',
		'<h3>More</h3>',
		'<p>Last paragraph.</p>'
	];
	const more = $derived(next[streamed.length - 2]);
</script>

<label>
	Preset
	<select bind:value={preset}>
		{#each presets as value (value)}<option>{value}</option>{/each}
	</select>
</label>

<Typography {preset} class="page" data-testid="article">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html rendered}
	<TypographyScroll aria-label="Tax by month" data-testid="scroll">
		<table>
			<thead>
				<tr>{#each { length: 12 }, month}<th>Month {month + 1}</th>{/each}</tr>
			</thead>
			<tbody>
				<tr>{#each { length: 12 }, month}<td>{(month + 1) * 1000} coins</td>{/each}</tr>
			</tbody>
		</table>
	</TypographyScroll>
	<TypographyExclude data-testid="exclude">
		<div class="card">
			<p>A component of your own</p>
			<a href="#problem">keeps its own styles.</a>
			<Typography><p>So does this one.</p></Typography>
		</div>
	</TypographyExclude>
	<p class="own">A class of your own wins without <code>!important</code>.</p>
</Typography>

<Typography size="20px" class="page" leading={1.5} flow="2em" data-testid="custom">
	<p>Set size, leading and flow</p>
	<h2>one by one</h2>
	<p>when no preset fits.</p>
</Typography>

<Typography dir="rtl" class="page" data-testid="rtl">
	<blockquote><p>מימין לשמאל</p></blockquote>
	<ul><li>אחת</li></ul>
</Typography>

<Typography preset="chat" class="page" data-testid="stream">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{#each streamed as block (block)}{@html block}{/each}
</Typography>
<button type="button" disabled={!more} onclick={() => more && streamed.push(more)}>Next block</button>

<style>
	:global(.page) {
		max-width: 42rem;
		margin-block: calc(var(--ui-space) * 6);
	}
	.card {
		padding: calc(var(--ui-space) * 4);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
	}
	.own {
		margin-block-start: 3px;
	}
</style>
