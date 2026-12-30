<script lang="ts">
	import { Separator } from '#lib/separator/index.js';
</script>

<h1>Separator</h1>

<h2>Horizontal and vertical</h2>
<div class="stack">
	<div>
		<strong>Components</strong>
		<div class="muted">A Svelte component library.</div>
	</div>
	<Separator data-testid="horizontal" />
	<div class="row" data-testid="links">
		<a href="#blog">Blog</a>
		<Separator orientation="vertical" data-testid="vertical" />
		<a href="#docs">Docs</a>
		<Separator orientation="vertical" />
		<a href="#source">Source</a>
	</div>
</div>

<h2>Menu</h2>
<div class="row">
	<div><strong>Settings</strong><div class="muted">Manage preferences</div></div>
	<Separator orientation="vertical" decorative />
	<div><strong>Account</strong><div class="muted">Profile and security</div></div>
	<Separator orientation="vertical" decorative />
	<div><strong>Help</strong><div class="muted">Support and docs</div></div>
</div>

<h2>List</h2>
<div class="stack" data-testid="list">
	<div class="pair"><span>Item 1</span><span class="muted">Value 1</span></div>
	<Separator decorative />
	<div class="pair"><span>Item 2</span><span class="muted">Value 2</span></div>
	<Separator decorative />
	<div class="pair"><span>Item 3</span><span class="muted">Value 3</span></div>
</div>

<h2>Right to left</h2>
<div class="row" dir="rtl">
	<span>مدونة</span>
	<Separator orientation="vertical" decorative />
	<span>وثائق</span>
	<Separator orientation="vertical" decorative />
	<span>مصدر</span>
</div>

<style>
	h2 {
		font-size: var(--ui-text-md);
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 3);
		max-width: 24rem;
	}
	/* Centred on purpose: the vertical line still fills the row. */
	.row {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 4);
	}
	.pair {
		display: flex;
		justify-content: space-between;
	}
	.muted {
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
	}
	a {
		color: inherit;
	}
</style>
