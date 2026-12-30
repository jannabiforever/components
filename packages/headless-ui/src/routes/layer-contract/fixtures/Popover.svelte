<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as Popover from '#lib/popover/index.js';

	let { children: inside }: { children: Snippet } = $props();
	let onsettled: (() => void) | undefined;
	// The choices that the layer model describes.
	const popover = Popover.use({
		outsideClick: 'close',
		focusOnOpen: 'stay',
		onclose: () => onsettled?.()
	});

	export function open(settled: () => void) {
		// `open` does nothing while it is open, but the contract asks for a new opening.
		popover.close();
		onsettled = settled;
		popover.open();
	}
	export const close = () => popover.close();
</script>

<Popover.Content of={popover}>{@render inside()}</Popover.Content>
