<script lang="ts">
	import MoveButton from './MoveButton.svelte';
	import type { CarouselMoveButtonProps } from './types.js';

	let props: CarouselMoveButtonProps = $props();
</script>

<MoveButton {...props} to="previous" />
