<script lang="ts">
	// Used by tests/slider-rules.spec.ts to see what each key does.
	import { Slider } from '#lib/slider/index.js';
</script>

{#each ['ltr', 'rtl'] as const as dir (dir)}
	<div {dir}>
		<Slider value={50} aria-label="{dir} horizontal" />
		<Slider value={50} orientation="vertical" aria-label="{dir} vertical" />
	</div>
{/each}
