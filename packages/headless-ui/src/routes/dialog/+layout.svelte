<script lang="ts">
	import * as Dialog from '#lib/dialog-draft/index.js';
	let { children } = $props();
</script>

<Dialog.Provider>{@render children()}</Dialog.Provider>
