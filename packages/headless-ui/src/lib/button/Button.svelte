<script lang="ts">
	import { press } from '../press.svelte.js';
	import type { ButtonProps } from './types.js';

	let {
		type = 'button',
		disabled = false,
		onpressstart,
		onpress,
		onpressend,
		onpresschange,
		children,
		...rest
	}: ButtonProps = $props();

	let pressed = $state(false);

	const reportPress = press<HTMLButtonElement>(() => ({
		disabled,
		onpressstart,
		onpress,
		onpressend,
		onpresschange(next) {
			pressed = next;
			onpresschange?.(next);
		}
	}));
</script>

<button {...rest} {type} {disabled} data-pressed={pressed ? '' : undefined} {@attach reportPress}>
	{@render children?.()}
</button>
