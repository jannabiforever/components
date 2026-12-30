<script lang="ts">
	import { DialogProvider, type EscapeRules } from '#lib/dialog/index.js';
	import { type Durations, type ToastPosition, ToastProvider } from '#lib/toast/index.js';
	import Demo from './Demo.svelte';

	const escape: EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const durations: Durations = {
		default: 5000,
		success: 5000,
		info: 5000,
		warning: 10_000,
		error: 'forever'
	};
	const positions = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'] as const;
	let position = $state<ToastPosition>('bottom-end');
	let dir = $state<'ltr' | 'rtl'>('ltr');
</script>

<div {dir}>
	<h1>Toast</h1>
	<p>
		<label>
			Position
			<select bind:value={position}>
				{#each positions as value (value)}<option>{value}</option>{/each}
			</select>
		</label>
		<label>
			Direction
			<select bind:value={dir}><option>ltr</option><option>rtl</option></select>
		</label>
	</p>
	<!-- An app puts both in its root layout. -->
	<DialogProvider {escape}>
		<ToastProvider {durations} {position} hotkey="F8" label="Notifications" closeLabel="Close">
			<Demo />
		</ToastProvider>
	</DialogProvider>
</div>
