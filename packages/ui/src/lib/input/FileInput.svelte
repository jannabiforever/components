<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import type { FileInputProps } from './types.js';
	import styles from './input.module.css';

	let { files = $bindable(), class: className, ...rest }: FileInputProps = $props();
	const control = inputControl(() => rest);
</script>

<!-- The browser ignores `null`, which would leave the old files chosen. An empty list clears them. -->
<input
	{...rest}
	{...control.props}
	type="file"
	class={[styles.input, className]}
	bind:files={() => files ?? new DataTransfer().files, (next) => (files = next)}
/>
