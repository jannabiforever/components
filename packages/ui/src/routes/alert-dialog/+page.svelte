<script lang="ts">
	import { Provider } from '@jannabiforever/headless-ui/dialog';
	import Demo from './Demo.svelte';
</script>

<h1>Alert dialog</h1>
<Provider
	escape={{
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	}}
>
	<Demo />
</Provider>
