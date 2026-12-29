<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	let { children } = $props();
</script>

<Dialog.Provider>{@render children()}</Dialog.Provider>
