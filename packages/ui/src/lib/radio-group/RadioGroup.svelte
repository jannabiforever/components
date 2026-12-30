<script lang="ts" generics="Value extends string">
	import { createRadioGroup } from '@jannabiforever/headless-ui/radio-group';
	import type { RadioGroupProps } from './types.js';

	let {
		of,
		name,
		form,
		required,
		disabled,
		onvaluechange,
		ends = 'wrap',
		children,
		class: className,
		...rest
	}: RadioGroupProps<Value> = $props();

	const uid = $props.id();
	// svelte-ignore state_referenced_locally a handle is made once, with its component
	const group = createRadioGroup(of, uid, () => ({
		...rest,
		name,
		form,
		required,
		disabled,
		onvaluechange,
		ends
	}));
</script>

<div {...rest} {...group.props} class={['radio-group', className]} {@attach group.attach}>
	{@render children()}
</div>

<style>
	.radio-group {
		display: grid;
		gap: calc(var(--ui-space) * 3);
		width: 100%;
	}
</style>
