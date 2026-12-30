// Writes rules/carousel.md by running the rules, so the page shows what the code does. If the two
// differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	layOut,
	nextCarousel,
	stopForMove,
	stopForRelease,
	type AutoplayHold,
	type AutoplayStop,
	type CarouselRules,
	type CarouselSignal,
	type CarouselState
} from '../src/lib/carousel/rules.js';
import { rovingKeys, type RovingMove } from '../src/lib/roving/rules.js';

const row = (cells: readonly unknown[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly unknown[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

// These are records, so a new choice, state, signal or reason does not compile until it is here.
const states: Record<CarouselState['name'], string> = {
	resting: 'At a stop.',
	following: 'A person or the browser is scrolling. The index is the nearest stop.',
	going: 'On the way to a stop that was asked for. The index is already that stop.'
};
const signals: { [Type in CarouselSignal['type']]: Extract<CarouselSignal, { type: Type }> } = {
	go: { type: 'go', index: 3 },
	grab: { type: 'grab' },
	scroll: { type: 'scroll', nearest: 2 },
	settle: { type: 'settle', nearest: 2 }
};
const signalMeanings: Record<CarouselSignal['type'], string> = {
	go: 'A button, a key, autoplay, a released mouse drag or the app asked for stop 3',
	grab: 'A wheel, a finger or a mouse drag took over',
	scroll: 'The browser scrolled, and stop 2 is the nearest',
	settle: 'Scrolling ended nearest to stop 2'
};
const holds: Record<AutoplayHold, string> = {
	moving: 'The carousel is not `resting`.',
	hover: 'A mouse is over the slides.',
	focus: 'Keyboard focus is in the carousel, but not on its play button.',
	hidden: 'The page is in a hidden tab.'
};
const autoplayStops: Record<AutoplayStop, string> = {
	toggled: 'The play button was pressed.',
	'person-moved': 'A person went to another stop, by any means.',
	'reached-end': 'It is at the last stop, and `ends` is `stop`.',
	'reduced-motion': 'The system asks for reduced motion. The play button can still turn it on.'
};
const ends: Record<CarouselRules['ends'], string> = { stop: '', wrap: '' };
const flings: Record<CarouselRules['fling'], string> = { one: '', many: '' };
const aligns: Record<CarouselRules['align'], string> = { start: '', center: '', end: '' };
const names = <Key extends string>(record: Record<Key, unknown>) => Object.keys(record) as Key[];

const moves: readonly RovingMove[] = ['next', 'previous', 'first', 'last'];

test('rules/carousel.md matches the code', () => {
	const keyRows = (['horizontal', 'vertical'] as const).flatMap((axis) =>
		Object.entries(rovingKeys[axis]).map(([direction, keys]) => [
			`\`${axis}\``,
			direction,
			...moves.map((move) =>
				Object.entries(keys)
					.filter(([, does]) => does === move)
					.map(([key]) => key)
					.join(', ')
			)
		])
	);
	const five = Array.from({ length: 5 }, (_, at) => ({ start: at * 100, size: 100 }));
	const pages = [0, 300, 600, 900, 1200];

	const page = [
		'<!-- Written by tests/carousel.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Carousel',
		'',
		'The code is in `src/lib/carousel`. Stops are counted from 0.',
		'',
		'## Where it can stop',
		'',
		'Five slides of 100 pixels in a viewport of 300. It never scrolls past the content, so some slides share a stop.',
		'',
		table(
			['`align`', 'Stops, in pixels', 'Stop of each slide'],
			names(aligns).map((align) => {
				const { stops, stopOfSlide } = layOut(align, 300, 500, five);
				return [`\`${align}\``, stops.join(', '), stopOfSlide.join(', ')];
			})
		),
		'',
		'## What moves it',
		'',
		table(
			['State', 'Meaning'],
			names(states).map((name) => [name, states[name]])
		),
		'',
		'From stop 1:',
		'',
		table(
			['State', 'Signal', 'Next state', 'Index'],
			names(states).flatMap((name) =>
				names(signals).flatMap((type) => {
					const from = { name, index: 1 };
					const to = nextCarousel(from, signals[type]);
					return to === from ? [] : [[name, type, to.name, to.index]];
				})
			)
		),
		'',
		'A signal that is not listed for a state changes nothing.',
		'',
		table(
			['Signal', 'When'],
			names(signals).map((type) => [type, signalMeanings[type]])
		),
		'',
		'## What each key does',
		'',
		'Only while focus is on the viewport itself or on the previous or next button. Keys pressed in a slide belong to what is in the slide.',
		'',
		table(['`axis`', 'Direction', ...moves], keyRows),
		'',
		'## Where a move goes',
		'',
		'With 5 stops:',
		'',
		table(
			['`ends`', 'From', ...moves],
			names(ends).flatMap((end) =>
				[0, 2, 4].map((from) => [
					`\`${end}\``,
					from,
					...moves.map((move) => stopForMove(end, 5, from, move) ?? 'stays')
				])
			)
		),
		'',
		'## Where a mouse drag ends',
		'',
		'Dragging from stop 1 of 5, with 300 pixels between stops. Speed is in pixels per millisecond when let go. For touch the browser decides, and `fling` sets `scroll-snap-stop`.',
		'',
		table(
			['Dragged', 'Speed', ...names(flings).map((fling) => `\`fling: ${fling}\``)],
			(
				[
					[100, 0],
					[200, 0],
					[500, 0],
					[20, 0.5],
					[20, -0.5],
					[200, 3]
				] as const
			).map(([dragged, speed]) => [
				dragged,
				speed,
				...names(flings).map((fling) => stopForRelease(fling, pages, 1, 300 + dragged, speed))
			])
		),
		'',
		'## Autoplay',
		'',
		'These make it wait. It goes on afterwards, with a full delay.',
		'',
		table(
			['Reason', 'When'],
			names(holds).map((hold) => [hold, holds[hold]])
		),
		'',
		'These turn it off until the play button is pressed.',
		'',
		table(
			['Reason', 'When'],
			names(autoplayStops).map((why) => [why, autoplayStops[why]])
		),
		'',
		'## What the browser does',
		'',
		'- It scrolls by touch, trackpad and wheel, and snaps to a stop. `fling` and `pastEnd` choose how.',
		'- It scrolls to a slide when something in it gets focus, so Tab reaches every slide.',
		'- It does not scroll by dragging with a mouse. `mouse: drag` adds that.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'carousel.md']);
});

test('one stop goes nowhere, and a drag stays inside', () => {
	expect(layOut('center', 300, 200, [{ start: 0, size: 200 }])).toEqual({
		stops: [0],
		stopOfSlide: [0]
	});
	expect(stopForMove('wrap', 1, 0, 'next')).toBeUndefined();
	expect(stopForRelease('many', [0, 300], 1, 300, 9)).toBe(1);
});
