<script lang="ts">
	import { Icon } from '#lib/icon/index.js';
	import { Kbd, KbdGroup } from '#lib/kbd/index.js';
</script>

<h1>Kbd</h1>
<div class="themes">
	{#each ['light', 'dark'] as const as theme (theme)}
		<section data-theme={theme}>
			<p><Kbd>Esc</Kbd> <Kbd>B</Kbd> <Kbd>⌘</Kbd></p>
			<p data-testid="group"><KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>B</Kbd></KbdGroup></p>
			<p>Press <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> to open the command menu.</p>
			<p><Kbd><Icon name="arrow-left" />Back</Kbd></p>
			<p class="filled" data-testid="filled">Save changes <Kbd>S</Kbd></p>
			<p dir="rtl"><KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>B</Kbd></KbdGroup></p>
		</section>
	{/each}
</div>

<style>
	.themes {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 6);
	}
	section {
		padding: calc(var(--ui-space) * 6);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-background);
		color: var(--ui-foreground);
	}
	.filled {
		width: fit-content;
		padding: calc(var(--ui-space) * 2);
		border-radius: var(--ui-radius-md);
		background: var(--ui-primary);
		color: var(--ui-primary-foreground);
	}
</style>
