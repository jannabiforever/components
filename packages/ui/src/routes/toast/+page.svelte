<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Toast from '#lib/toast/index.js';
	import Demo from './Demo.svelte';

	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const durations: Toast.Durations = {
		default: 5000,
		success: 5000,
		info: 5000,
		warning: 10_000,
		error: 'forever'
	};
	const positions = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'] as const;
	let position = $state<Toast.ToastPosition>('bottom-end');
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
	<Dialog.Provider {escape}>
		<Toast.Provider {durations} {position} hotkey="F8" label="Notifications" closeLabel="Close">
			<Demo />
		</Toast.Provider>
	</Dialog.Provider>
</div>
