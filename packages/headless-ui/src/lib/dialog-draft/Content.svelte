<script lang="ts" generics="Data, Result">
	import type { DialogBody, DialogHandle } from './dialog.svelte.js';
	let { of, children }: { of: DialogHandle<Data, Result>; children: DialogBody<Data, Result> } =
		$props();
	$effect.pre(() => {
		of.body = children;
	});
</script>
