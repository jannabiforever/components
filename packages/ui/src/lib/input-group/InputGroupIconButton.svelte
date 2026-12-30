<script lang="ts">
	import { IconButton } from '../button/index.js';
	import type { InputGroupIconButtonProps } from './types.js';

	let { size = 'xs', variant = 'ghost', ...rest }: InputGroupIconButtonProps = $props();
</script>

<IconButton {...rest} {size} {variant} />
