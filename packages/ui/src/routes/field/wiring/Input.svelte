<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { inputControl } from '@jannabiforever/headless-ui/field';

	let rest: HTMLInputAttributes = $props();
	const control = inputControl(() => rest);
</script>

<input {...rest} {...control.props} />
