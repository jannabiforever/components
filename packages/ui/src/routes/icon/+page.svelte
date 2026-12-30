<script lang="ts">
	import { Icon, IconFrame, iconNames } from '#lib/icon/index.js';
</script>

<h1>Icon</h1>
<ul>
	{#each iconNames as name (name)}<li><Icon {name} /> {name}</li>{/each}
	<li><IconFrame label="Square"><rect x="5" y="5" width="14" height="14" /></IconFrame> your own shape</li>
</ul>

<style>
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		gap: calc(var(--ui-space) * 3);
	}
	li {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
	}
</style>
