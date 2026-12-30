<script lang="ts">
	import { elementControl, type LabelClick } from '@jannabiforever/headless-ui/field';

	let { labelClick, onclick }: { labelClick: LabelClick; onclick?: () => void } = $props();
	// svelte-ignore state_referenced_locally
	const control = elementControl({ role: 'slider', labelClick }, () => ({}));
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_role_has_required_aria_props, a11y_no_noninteractive_tabindex -->
<div {...control.props} tabindex="0" aria-valuenow={5} {onclick}>5</div>
