<script lang="ts">
	import { Button } from '../button/index.js';
	import type { InputGroupButtonProps } from './types.js';

	let { size = 'xs', variant = 'ghost', ...rest }: InputGroupButtonProps = $props();
</script>

<Button {...rest} {size} {variant} />
