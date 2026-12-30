<script lang="ts">
	import type { Snippet } from 'svelte';
	import { createField, type FieldOptions } from '@jannabiforever/headless-ui/field';

	let { children, ...options }: FieldOptions & { children: Snippet } = $props();
	const uid = $props.id();
	const field = createField(uid, () => options);
</script>

<div data-invalid={field.invalid || undefined} data-disabled={field.disabled || undefined}>
	{@render children()}
</div>
