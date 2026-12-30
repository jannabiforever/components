<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { buttonControl, type ButtonRole, type LabelClick } from '@jannabiforever/headless-ui/field';

	let {
		role,
		labelClick,
		children,
		...rest
	}: Omit<HTMLButtonAttributes, 'role'> & { role: ButtonRole; labelClick: LabelClick } = $props();
	// svelte-ignore state_referenced_locally
	const control = buttonControl({ role, labelClick }, () => rest);
</script>

<button type="button" {...rest} {...control.props}>{@render children?.()}</button>
