<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fieldDescription, fieldTitle } from '@jannabiforever/headless-ui/field';

	let { as, id, children }: { as: 'title' | 'description'; id?: string; children: Snippet } =
		$props();
	// svelte-ignore state_referenced_locally
	const text = (as === 'title' ? fieldTitle : fieldDescription)(() => ({ id }));
</script>

<p {...text.props}>{@render children()}</p>
