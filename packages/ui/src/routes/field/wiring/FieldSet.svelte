<script lang="ts">
	import type { Snippet } from 'svelte';
	import { createFieldSet, type FieldSetOptions } from '@jannabiforever/headless-ui/field';

	let { children, ...options }: FieldSetOptions & { children: Snippet } = $props();
	const uid = $props.id();
	const set = createFieldSet(uid, () => options);
</script>

<fieldset {...set.props}>{@render children()}</fieldset>
