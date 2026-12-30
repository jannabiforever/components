<!-- A dialog attached to an edge of the screen. For one that can be dragged, see `drawer`. -->
<script lang="ts" generics="Data, Result">
	import DialogContent from '../dialog/Content.svelte';
	import { watchOutside } from '../dialog/outside.js';
	import { getLayerStack } from '../layers/stack.svelte.js';
	import type { SheetContentProps } from './types.js';

	let { of, side, outsideClick, ...rest }: SheetContentProps<Data, Result> = $props();
	const stack = getLayerStack();

	const attach = (shell: HTMLElement) =>
		watchOutside(shell, {
			stack,
			of,
			get outsideClick() {
				return outsideClick;
			}
		});
</script>

<DialogContent {...rest} {of} data-sheet={side} {@attach attach} />
