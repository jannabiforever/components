<script lang="ts">
	import Answer from './Answer.svelte';
	import type { AnswerProps } from './types.js';

	let props: AnswerProps = $props();
</script>

<!-- Focus starts on the safe choice. An `autofocus` on something before it wins. -->
<Answer autofocus {...props} choice="cancel" />
