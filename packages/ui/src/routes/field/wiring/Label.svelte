<script lang="ts">
	import type { HTMLLabelAttributes } from 'svelte/elements';
	import { fieldLabel } from '@jannabiforever/headless-ui/field';

	let { children, ...rest }: HTMLLabelAttributes = $props();
	const label = fieldLabel(() => rest);
</script>

<label {...rest} {...label.props}>{@render children?.()}</label>
