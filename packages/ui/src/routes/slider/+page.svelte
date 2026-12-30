<script lang="ts">
	import {
		Field,
		FieldDescription,
		FieldError,
		FieldLabel,
		FieldLegend,
		FieldSet
	} from '#lib/field/index.js';
	import { RangeSlider, Slider, type SliderRange } from '#lib/slider/index.js';

	let volume = $state(33);
	let price = $state<SliderRange>([20, 80]);
	let hours = $state<SliderRange>([9, 17]);
	let zoom = $state(0.3);
	let max = $state(100);
	let limited = $state(20);
	let sent = $state('');
	let events = $state<string[]>([]);

	const clock = (hour: number) => `${hour}:00`;
	const log = (event: Event) => (events = [...events, `${event.type} ${price.join('-')}`]);
</script>

<h1>Slider</h1>

<div class="demos">
	<section>
		<h2>One value</h2>
		<Field>
			<FieldLabel>Volume</FieldLabel>
			<Slider bind:value={volume} {max} />
			<FieldDescription>{volume} of {max}</FieldDescription>
		</Field>
		<p>
			<button onclick={() => (volume = 80)}>Set 80</button>
			<button onclick={() => (max = max === 100 ? 50 : 100)}>Change max</button>
		</p>
		<Field>
			<FieldLabel>Zoom</FieldLabel>
			<Slider bind:value={zoom} max={1} step={0.1} aria-valuetext="{Math.round(zoom * 100)}%" />
			<FieldDescription>{zoom}</FieldDescription>
		</Field>
		<Field>
			<FieldLabel>At most 40</FieldLabel>
			<Slider bind:value={() => limited, (next) => (limited = Math.min(next, 40))} />
		</Field>
	</section>

	<section>
		<h2>A range</h2>
		<Field>
			<FieldLabel>Price</FieldLabel>
			<RangeSlider
				bind:value={price}
				labels={['Lowest price', 'Highest price']}
				collision="stop"
				oninput={log}
				onchange={log}
				data-testid="price"
			/>
			<FieldDescription>${price[0]} to ${price[1]}. The thumbs stop at each other.</FieldDescription>
		</Field>
		<FieldSet>
			<FieldLegend variant="label">Opening hours</FieldLegend>
			<RangeSlider
				bind:value={hours}
				max={24}
				labels={['Opens', 'Closes']}
				valueTexts={[clock(hours[0]), clock(hours[1])]}
				collision="push"
				data-testid="hours"
			/>
			<FieldDescription>
				{clock(hours[0])} to {clock(hours[1])}. A thumb pushes the other.
			</FieldDescription>
		</FieldSet>
		<output data-testid="events">{events.join(', ')}</output>
	</section>

	<section>
		<h2>Vertical</h2>
		<div class="row">
			<Slider value={25} orientation="vertical" aria-label="Bass" />
			<Slider value={60} orientation="vertical" aria-label="Treble" />
			<RangeSlider
				value={[30, 70]}
				orientation="vertical"
				collision="stop"
				aria-label="Band"
				labels={['Low cut', 'High cut']}
				data-testid="band"
			/>
			<div dir="rtl"><Slider value={50} orientation="vertical" aria-label="Vertical in Arabic" /></div>
		</div>
	</section>

	<section dir="rtl" lang="ar">
		<h2>من اليمين إلى اليسار</h2>
		<Field>
			<FieldLabel>الصوت</FieldLabel>
			<Slider value={30} data-testid="rtl" />
		</Field>
		<Field>
			<FieldLabel>السعر</FieldLabel>
			<RangeSlider value={[10, 40]} labels={['من', 'إلى']} collision="stop" data-testid="rtl-range" />
		</Field>
	</section>

	<section>
		<h2>In a form</h2>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				sent = JSON.stringify([...new FormData(event.currentTarget)]);
			}}
		>
			<Field>
				<FieldLabel>Rating</FieldLabel>
				<Slider value={6} max={10} step={2} name="rating" />
			</Field>
			<Field invalid={['Pick a wider range.']} required>
				<FieldLabel>Age</FieldLabel>
				<FieldDescription>Of the people you want to reach.</FieldDescription>
				<RangeSlider
					value={[30, 35]}
					labels={['Youngest', 'Oldest']}
					names={['age_min', 'age_max']}
					collision="push"
				/>
				<FieldError />
			</Field>
			<p><button>Send</button> <button type="reset">Reset</button></p>
		</form>
		<output data-testid="sent">{sent}</output>
	</section>

	<section>
		<h2>Disabled</h2>
		<Field disabled>
			<FieldLabel>Brightness</FieldLabel>
			<Slider value={50} />
		</Field>
		<FieldSet disabled>
			<FieldLegend variant="label">Contrast</FieldLegend>
			<RangeSlider
				value={[25, 75]}
				labels={['Darkest', 'Brightest']}
				collision="stop"
				data-testid="disabled"
			/>
		</FieldSet>
	</section>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
		gap: calc(var(--ui-space) * 8) calc(var(--ui-space) * 12);
	}
	section,
	form {
		display: grid;
		align-content: start;
		gap: calc(var(--ui-space) * 5);
		min-width: 0;
	}
	h2 {
		margin: 0;
		font-size: var(--ui-text-sm);
		color: var(--ui-muted-foreground);
	}
	p {
		margin: 0;
	}
	.row {
		display: flex;
		gap: calc(var(--ui-space) * 8);
	}
	output {
		font-size: var(--ui-text-xs);
		overflow-wrap: anywhere;
	}
</style>
