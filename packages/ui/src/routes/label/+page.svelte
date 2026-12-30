<script lang="ts">
	import { Label } from '#lib/label/index.js';

	const uid = $props.id();
</script>

<h1>Label</h1>

<h2>Above an input</h2>
<div class="stack">
	<Label for="{uid}-email">Email</Label>
	<input id="{uid}-email" type="email" />
</div>

<h2>Beside a checkbox</h2>
<div class="row">
	<input id="{uid}-terms" type="checkbox" />
	<Label for="{uid}-terms">Accept terms and conditions</Label>
</div>

<h2>Around a checkbox</h2>
<Label for={null}><input type="checkbox" /> Send me news</Label>

<h2>Disabled</h2>
<div class="stack">
	<div class="row">
		<input id="{uid}-beside" type="checkbox" disabled />
		<Label for="{uid}-beside" disabled>Disabled beside</Label>
	</div>
	<Label for={null}><input type="checkbox" disabled /> Disabled inside</Label>
</div>

<h2>Right to left</h2>
<div dir="rtl">
	<Label for={null}><input type="checkbox" /> قبول الشروط والأحكام</Label>
</div>

<style>
	.stack {
		display: grid;
		gap: calc(var(--ui-space) * 2);
		max-width: 20rem;
	}
	.row {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
	}
</style>
