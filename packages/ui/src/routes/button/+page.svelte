<script lang="ts">
	import {
		Button,
		IconButton,
		LinkButton,
		type ButtonSize,
		type ButtonVariant
	} from '#lib/button/index.js';
	import { Icon } from '#lib/icon/index.js';

	const variants: ButtonVariant[] = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'];
	const sizes: ButtonSize[] = ['xs', 'sm', 'default', 'lg'];
	let presses = $state(0);
</script>

<h1>Button</h1>

<h2>Variants</h2>
<div>
	{#each variants as variant (variant)}<Button {variant}>{variant}</Button>{/each}
</div>
<div>
	{#each variants as variant (variant)}<Button {variant} disabled>{variant}</Button>{/each}
</div>

<h2>Sizes</h2>
{#each sizes as size (size)}
	<div>
		<Button {size}>{size}</Button>
		<Button {size} variant="outline"><Icon name="plus" data-icon="inline-start" /> Start</Button>
		<Button {size} variant="outline">End <Icon name="plus" data-icon="inline-end" /></Button>
		<IconButton {size} variant="outline" label="Add {size}"><Icon name="plus" /></IconButton>
	</div>
{/each}

<h2>Link</h2>
<div>
	<LinkButton href="#link">Go</LinkButton>
	<LinkButton href="#link" variant="link">Read more</LinkButton>
</div>

<h2>Your own class</h2>
<div>
	<Button class="pill" onpress={() => presses++}>Pressed {presses}</Button>
</div>

<div dir="rtl">
	<Button><Icon name="plus" data-icon="inline-start" /> إضافة</Button>
</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		margin-block: calc(var(--ui-space) * 2);
	}
	div :global(.pill) {
		border-radius: var(--ui-radius-full);
	}
</style>
