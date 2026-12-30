<!-- For `tests/toast.spec.ts`. -->
<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Toast from '#lib/toast/index.js';
	import Demo from './Demo.svelte';

	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const durations: Toast.Durations = {
		default: 1000,
		success: 1000,
		info: 1000,
		warning: 1000,
		error: 'forever'
	};
	let mounted = $state(true);
</script>

<h1>Toast</h1>
<button onclick={() => (mounted = false)}>remove provider</button>
<Dialog.Provider {escape}>
	{#if mounted}
		<Toast.Provider {durations} hotkey="F8" label="Notifications" class="toasts">
			{#snippet toast(toast)}
				<div class="toast" data-kind={toast.content.kind}>
					<strong>{toast.content.title}</strong>
					{toast.content.description}
					{#if toast.content.action}
						<button onclick={toast.act}>{toast.content.action.label}</button>
					{/if}
					<button onclick={toast.dismiss} aria-label="Close {toast.content.title}">×</button>
				</div>
			{/snippet}
			<Demo />
		</Toast.Provider>
	{/if}
</Dialog.Provider>
<p id="after">After the provider</p>

<style>
	:global(.toasts) {
		inset: auto 0 0 auto;
		margin: 0;
		border: 0;
	}
	.toast {
		padding: 1rem;
		border: 1px solid;
	}
</style>
