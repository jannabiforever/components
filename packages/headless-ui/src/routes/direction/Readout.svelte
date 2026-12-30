<script lang="ts">
	import { directionOf, sideForKey, useDirection } from '#lib/direction/index.js';

	let { name }: { name: string } = $props();

	const direction = useDirection();
	let pressed = $state('');
</script>

<p>
	{name}: <output aria-label={name}>{direction.current}</output>
	<button
		onkeydown={(event) => {
			const side = sideForKey(directionOf(event.currentTarget), event.key);
			if (side) pressed = side;
		}}>{name} arrows</button
	>
	<output aria-label="{name} side">{pressed}</output>
</p>
