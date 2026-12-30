<!-- For `tests/anchored.spec.ts`. The address sets the options and where the anchor is. -->
<script lang="ts">
	import { page } from '$app/state';
	import { anchored, type Align, type Side } from '#lib/anchored/index.js';

	const get = (name: string) => page.url.searchParams.get(name);
	let anchor = $state.raw<HTMLElement>();
	let moved = $state(0);
</script>

<div dir={get('rtl') ? 'rtl' : 'ltr'} style="height: 3000px">
	<button
		bind:this={anchor}
		onclick={() => (moved += 30)}
		style="position: absolute; left: {get('x') ?? 300}px; top: {Number(get('y') ?? 300) +
			moved}px; width: 100px; height: 40px"
	>
		anchor
	</button>
	<div
		popover="manual"
		data-testid="panel"
		style="width: 200px; height: {get('h') ?? 100}px; padding: 0; border: 0"
		{@attach (node) => node.showPopover()}
		{@attach anchored(() => ({
			anchor,
			gap: 4,
			side: (get('side') ?? undefined) as Side | undefined,
			align: (get('align') ?? undefined) as Align | undefined
		}))}
	>
		panel
	</div>
</div>
