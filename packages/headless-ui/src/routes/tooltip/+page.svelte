<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Tooltip from '#lib/tooltip/index.js';
	import Demo from './Demo.svelte';
	import InLayers from './InLayers.svelte';

	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const delays = {
		openDelay: 50,
		closeDelay: 200,
		group: Tooltip.createGroup({ skipDelayFor: 300 })
	};
</script>

<h1>Tooltip</h1>
<Demo {delays} />
<!-- Only the dialog and the popover need it. -->
<Dialog.Provider {escape}><InLayers {delays} /></Dialog.Provider>
