<script lang="ts">
	import { fieldError } from '@jannabiforever/headless-ui/field';

	const error = fieldError();
</script>

<div {...error.props} aria-live="polite">
	{#each error.messages as message (message)}<p>{message}</p>{/each}
</div>
