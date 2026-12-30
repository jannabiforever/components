<script lang="ts">
	import { Button } from '../button/index.js';
	import { nextOn } from './rules.js';
	import type { ToggleProps } from './types.js';

	let { on = $bindable(), onpress, ...rest }: ToggleProps = $props();
</script>

<Button
	{...rest}
	type="button"
	aria-pressed={on ?? false}
	onpress={(event) => {
		on = nextOn(on ?? false);
		onpress?.(event);
	}}
/>
