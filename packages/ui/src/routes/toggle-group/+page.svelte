<script lang="ts">
	import { Icon, IconFrame } from '#lib/icon/index.js';
	import {
		ToggleGroup,
		ToggleGroupIconItem,
		ToggleGroupItem,
		useToggleGroupMany,
		useToggleGroupOne,
		useToggleGroupOptional,
		type ToggleGroupSize
	} from '#lib/toggle-group/index.js';

	const marks = {
		bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z',
		italic: 'M19 5h-9M14 19H5M15 5L9 19',
		underline: 'M6 4v6a6 6 0 0 0 12 0V4M4 20h16'
	} as const;
	type Mark = keyof typeof marks;
	const markNames = Object.keys(marks) as Mark[];

	const sizes: ToggleGroupSize[] = ['sm', 'default', 'lg'];
	const weights = { light: 300, normal: 400, medium: 500, bold: 700 } as const;
	type Weight = keyof typeof weights;
	const weightNames = Object.keys(weights) as Weight[];

	const basic = useToggleGroupMany<Mark>(['bold']);
	const outline = useToggleGroupMany<Mark>(['bold', 'italic']);
	const joined = useToggleGroupMany<Mark>(['bold', 'italic']);
	const period = useToggleGroupOne<'all' | 'missed'>('all');
	const filter = useToggleGroupOptional<'today' | 'week' | 'month'>('week');
	const vertical = useToggleGroupMany<Mark>(['italic'], () => ({ orientation: 'vertical' }));
	const verticalJoined = useToggleGroupMany<Mark>(['italic'], () => ({ orientation: 'vertical' }));
	const disabled = useToggleGroupMany<Mark>(['bold'], () => ({ disabled: true }));
	const weight = useToggleGroupOne<Weight>('normal');
	const arabic = useToggleGroupOne<'list' | 'grid' | 'cards'>('list');
</script>

{#snippet mark(name: Mark)}
	<IconFrame><path d={marks[name]} /></IconFrame>
{/snippet}

<h1>Toggle Group</h1>
<div class="demos">
	<section>
		<h2>Default</h2>
		<ToggleGroup of={basic} aria-label="Default">
			{#each markNames as name (name)}
				<ToggleGroupIconItem of={basic} value={name} label={name}>{@render mark(name)}</ToggleGroupIconItem>
			{/each}
		</ToggleGroup>
	</section>

	<section>
		<h2>Outline</h2>
		<ToggleGroup of={outline} variant="outline" aria-label="Outline">
			{#each markNames as name (name)}
				<ToggleGroupIconItem of={outline} value={name} label={name}>{@render mark(name)}</ToggleGroupIconItem>
			{/each}
		</ToggleGroup>
	</section>

	<section>
		<h2>Joined</h2>
		<ToggleGroup of={joined} variant="outline" joined aria-label="Joined">
			{#each markNames as name (name)}
				<ToggleGroupIconItem of={joined} value={name} label={name}>{@render mark(name)}</ToggleGroupIconItem>
			{/each}
		</ToggleGroup>
	</section>

	<section>
		<h2>One or none, with text</h2>
		<ToggleGroup of={filter} variant="outline" joined aria-label="Filter">
			<ToggleGroupItem of={filter} value="today"><Icon name="calendar" /> Today</ToggleGroupItem>
			<ToggleGroupItem of={filter} value="week">Week</ToggleGroupItem>
			<ToggleGroupItem of={filter} value="month">Month</ToggleGroupItem>
		</ToggleGroup>
	</section>

	<section>
		<h2>Sizes</h2>
		{#each sizes as size (size)}
			<ToggleGroup of={period} {size} variant="outline" aria-label="Size {size}">
				<ToggleGroupItem of={period} value="all">All</ToggleGroupItem>
				<ToggleGroupItem of={period} value="missed">Missed</ToggleGroupItem>
			</ToggleGroup>
		{/each}
	</section>

	<section>
		<h2>Vertical</h2>
		<div class="row">
			<ToggleGroup of={vertical} aria-label="Vertical">
				{#each markNames as name (name)}
					<ToggleGroupIconItem of={vertical} value={name} label={name}>{@render mark(name)}</ToggleGroupIconItem>
				{/each}
			</ToggleGroup>
			<ToggleGroup of={verticalJoined} variant="outline" joined aria-label="Vertical, joined">
				{#each markNames as name (name)}
					<ToggleGroupIconItem of={verticalJoined} value={name} label={name}>{@render mark(name)}</ToggleGroupIconItem>
				{/each}
			</ToggleGroup>
		</div>
	</section>

	<section>
		<h2>Disabled</h2>
		<ToggleGroup of={disabled} aria-label="Disabled">
			{#each markNames as name (name)}
				<ToggleGroupIconItem of={disabled} value={name} label={name}>{@render mark(name)}</ToggleGroupIconItem>
			{/each}
		</ToggleGroup>
	</section>

	<section>
		<h2>Your own look</h2>
		<ToggleGroup of={weight} variant="outline" size="lg" aria-label="Font weight">
			{#each weightNames as name (name)}
				<ToggleGroupItem of={weight} value={name} class="weight">
					<span style:font-weight={weights[name]}>Aa</span>
					<small>{name}</small>
				</ToggleGroupItem>
			{/each}
		</ToggleGroup>
	</section>

	<section dir="rtl" lang="ar">
		<h2>العرض</h2>
		<ToggleGroup of={arabic} variant="outline" joined aria-label="العرض">
			<ToggleGroupItem of={arabic} value="list">قائمة</ToggleGroupItem>
			<ToggleGroupItem of={arabic} value="grid">شبكة</ToggleGroupItem>
			<ToggleGroupItem of={arabic} value="cards">بطاقات</ToggleGroupItem>
		</ToggleGroup>
	</section>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
		gap: calc(var(--ui-space) * 8);
	}
	section {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: calc(var(--ui-space) * 2);
	}
	h2 {
		margin: 0;
		font-size: var(--ui-text-sm);
		color: var(--ui-muted-foreground);
	}
	.row {
		display: flex;
		gap: calc(var(--ui-space) * 6);
	}
	section :global(.weight) {
		flex-direction: column;
		gap: 0;
		block-size: 4rem;
		inline-size: 4rem;
	}
	small {
		font-size: var(--ui-text-xs);
		font-weight: 400;
	}
</style>
