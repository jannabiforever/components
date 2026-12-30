<script lang="ts">
	import Answer from './Answer.svelte';
	import type { AnswerProps } from './types.js';

	let props: AnswerProps = $props();
</script>

<Answer {...props} choice="action" />
