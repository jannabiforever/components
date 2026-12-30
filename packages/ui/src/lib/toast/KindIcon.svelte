<script lang="ts">
	import type { ShownKind } from '@jannabiforever/headless-ui/toast';
	import { IconFrame } from '../icon/index.js';

	let { kind }: { kind: Exclude<ShownKind, 'default'> } = $props();
</script>

{#if kind === 'loading'}
	<IconFrame class="ui-toast-spinner"><path d="M21 12a9 9 0 1 1-6-8.5" /></IconFrame>
{:else}
	<IconFrame>
		{#if kind === 'warning'}
			<path d="M12 3 2 20h20Z M12 9.5v4 M12 17v.01" />
		{:else if kind === 'error'}
			<path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3Z M9 9l6 6 M15 9l-6 6" />
		{:else}
			<circle cx="12" cy="12" r="9" />
			<path d={kind === 'success' ? 'm8 12 3 3 5-6' : 'M12 11v5 M12 8v.01'} />
		{/if}
	</IconFrame>
{/if}

<style>
	/* The icon renders the element, out of reach of scoped styles. */
	:global(.ui-toast-spinner) {
		animation: ui-toast-spin 1s linear infinite;
	}

	@keyframes -global-ui-toast-spin {
		to {
			rotate: 1turn;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.ui-toast-spinner) {
			animation: none;
		}
	}
</style>
