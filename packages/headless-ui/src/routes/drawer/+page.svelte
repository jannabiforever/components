<!-- For `tests/drawer.spec.ts`. The address sets the options, such as ?side=left&swipe=stay -->
<script lang="ts">
	import { page } from '$app/state';
	import * as Dialog from '#lib/dialog/index.js';
	import * as Drawer from '#lib/drawer/index.js';

	const sides = ['top', 'right', 'bottom', 'left'] as const;
	const asked = (name: string) => page.url.searchParams.get(name);
	const side = $derived(sides.find((side) => side === asked('side')) ?? 'bottom');
	const swipe = $derived(asked('swipe') === 'stay' ? 'stay' : 'close');
	const outside = $derived(asked('outside') === 'stay' ? 'stay' : 'close');

	const plain = Dialog.use<string, string>();
	const snapping = Dialog.use();
	const nested = Dialog.use();
	let snap = $state<'200px' | '60%' | 'full'>();
	let log = $state<string[]>([]);
</script>

<button onclick={async () => log.push(String(await plain.open('a.txt')))}>open plain</button>
<button onclick={() => snapping.open()}>open snapping</button>
<p id="log">{log.join(',')}</p>
<p id="snap">{snap}</p>

<Drawer.Content of={plain} {side} {swipe} outsideClick={outside}>
	{#snippet children(name, close)}
		<Drawer.Handle label="Close" />
		<h2>{name}</h2>
		<p>Some text to select or drag.</p>
		<button onclick={() => close('saved')}>save</button>
		<button onclick={() => nested.open()}>open nested</button>
		<input type="range" aria-label="volume" />
	{/snippet}
</Drawer.Content>

<Drawer.Content of={nested} side="bottom" swipe="close" outsideClick="close">
	{#snippet children()}<h2>nested</h2>{/snippet}
</Drawer.Content>

<Drawer.Content
	of={snapping}
	side="bottom"
	{swipe}
	outsideClick={outside}
	snapPoints={['200px', '60%', 'full']}
	bind:snap
>
	{#snippet children()}
		<Drawer.Handle label="Resize" />
		<h2>snapping</h2>
		<div class="scroller">
			{#each { length: 30 } as _, i (i)}<p>row {i}</p>{/each}
		</div>
		<button>last</button>
	{/snippet}
</Drawer.Content>

<style>
	:global(dialog[data-drawer]) {
		position: fixed;
		/* Closed dialogs are hidden, and only Chromium holds that back for a transition. */
		display: block;
		box-sizing: border-box;
		max-width: none;
		max-height: none;
		margin: 0;
		overflow: visible;
		transition:
			translate 0.2s,
			transform 0.2s,
			overlay 0.2s allow-discrete;
	}
	:global(dialog[data-drawer][data-dragging]) {
		transition: none;
	}
	:global(dialog[data-drawer='bottom'], dialog[data-drawer='top']) {
		width: 100%;
		height: 400px;
	}
	:global(dialog[data-drawer='bottom']) {
		inset: auto 0 0;
	}
	:global(dialog[data-drawer='bottom']:not([open])) {
		transform: translateY(100%);
	}
	@starting-style {
		:global(dialog[data-drawer='bottom'][open]) {
			transform: translateY(100%);
		}
	}
	:global(dialog[data-drawer='top']) {
		inset: 0 0 auto;
	}
	:global(dialog[data-drawer='top']:not([open])) {
		transform: translateY(-100%);
	}
	@starting-style {
		:global(dialog[data-drawer='top'][open]) {
			transform: translateY(-100%);
		}
	}
	:global(dialog[data-drawer='left'], dialog[data-drawer='right']) {
		width: 300px;
		height: 100%;
	}
	:global(dialog[data-drawer='left']) {
		inset: 0 auto 0 0;
	}
	:global(dialog[data-drawer='left']:not([open])) {
		transform: translateX(-100%);
	}
	@starting-style {
		:global(dialog[data-drawer='left'][open]) {
			transform: translateX(-100%);
		}
	}
	:global(dialog[data-drawer='right']) {
		inset: 0 0 0 auto;
	}
	:global(dialog[data-drawer='right']:not([open])) {
		transform: translateX(100%);
	}
	@starting-style {
		:global(dialog[data-drawer='right'][open]) {
			transform: translateX(100%);
		}
	}
	:global(dialog[data-drawer]:has(.scroller)) {
		height: 90dvh;
	}
	/* On the side the drawer opens towards, where there is room to drag. */
	:global(dialog[data-drawer='left'] [data-drawer-handle]) {
		float: right;
	}
	:global(dialog[data-drawer='top'] [data-drawer-handle]) {
		position: absolute;
		bottom: 0;
	}
	.scroller {
		height: 50dvh;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
</style>
