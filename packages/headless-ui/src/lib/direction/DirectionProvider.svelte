<!--
@component
Sets the reading direction for everything inside it. It renders one element with `dir`, so that the
browser and `useDirection` cannot disagree. The element makes no box, so layout is unaffected.

For a whole page, set `dir` on `<html>` too: only that moves the page's own scrollbar.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { provideDirection } from './context.js';
	import type { Direction } from './rules.js';

	let { direction, children }: { direction: Direction; children: Snippet } = $props();

	provideDirection({
		get current() {
			return direction;
		}
	});
</script>

<div dir={direction} style:display="contents">{@render children()}</div>
