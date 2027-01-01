// Writes rules/closing.md from `closeRules`, and tries each cell in a real browser. If the page or
// a browser differs from the rules, this fails. `pnpm rules` rewrites the page.
import { expect, test, type Page } from '@playwright/test';
import {
	closeRules,
	type CloseRule,
	type CloseSignal,
	type Overlay
} from '../src/lib/layers/close-rules.js';
import type {} from '../src/routes/closing/closing.js';

// Records, so a new overlay or signal does not compile until it is added here.
const overlays = Object.keys({
	Dialog: 0,
	AlertDialog: 0,
	Sheet: 0,
	Drawer: 0,
	Popover: 0
} satisfies Record<Overlay, 0>) as Overlay[];

const notes: Record<CloseSignal, string> = {
	'user:escape': 'Escape, if it is the top layer or the `EscapeRules` continue down to it.',
	'user:close-button': 'A `Dialog.Close` in it.',
	'user:trigger': 'Its trigger was clicked while it was open.',
	'user:outside': 'A click that starts and ends outside it, and not on a layer above it.',
	'user:swipe': 'It was dragged off the screen.',
	'user:handle': 'A click on the handle of a drawer with one snap point.',
	'browser:back': 'The Android back gesture, which follows the same `EscapeRules` as Escape.',
	'browser:closed':
		'The element itself was closed, such as by a form with `method="dialog"` or a call to `hidePopover()`.',
	'app:result':
		'The content called `close(result)`, or an alert dialog was answered with one of its buttons.',
	'app:close': 'The app called `dismiss()`, or `close()` for a popover.',
	'app:reopen': 'The app called `open()` while it was open. A dialog then opens again with the new data.',
	'app:removed': 'The component that made it, or its content, was destroyed.',
	'layers:below-closed': 'A layer below it closed.',
	'layers:other-opened': 'A layer opened from below it.'
};
const signals = Object.keys(notes) as CloseSignal[];

const cells: Record<CloseRule, string> = {
	closes: 'closes',
	outsideClick: 'if `outsideClick` is `close`',
	swipe: 'if `swipe` is `close`',
	stays: 'stays open',
	none: '-'
};

const row = (values: readonly string[]) => `| ${values.join(' | ')} |`;
const text = [
	'<!-- Written by tests/closing-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# What closes an overlay',
	'',
	'The code is in `src/lib/layers/close-rules.ts`. `-` means that it cannot happen to that one.',
	'',
	row(['Cause', ...overlays]),
	row(Array(overlays.length + 1).fill('---')),
	...signals.map((signal) =>
		row([`\`${signal}\``, ...overlays.map((overlay) => cells[closeRules[signal][overlay]])])
	),
	'',
	'| Cause | When |',
	'| --- | --- |',
	...signals.map((signal) => row([`\`${signal}\``, notes[signal]])),
	'',
	'## What the app is told',
	'',
	'| | `app:result` | Any other cause |',
	'| --- | --- | --- |',
	'| `open()` of a Dialog, Sheet or Drawer | the result | `undefined` |',
	'| `open()` of an AlertDialog | `action` or `cancel` | `dismissed` |',
	'| `onclose` of a Dialog, Sheet or Drawer | `{ cause, result }` | `{ cause }` |',
	'| `onclose` of a Popover | - | the cause |',
	'',
	'`onclose` runs once for each time it was open. One `useDialog` can be shown as a Dialog, a Sheet or a Drawer, so its type has the causes of all of them.',
	'',
	'Which layer closes first, and where focus goes, is under "Layers" in [RULES.md](../RULES.md).',
	''
].join('\n');

test('closing.md matches the rules', () => {
	expect(text).toMatchSnapshot(['rules', 'closing.md']);
});

const tried = (page: Page) => page.locator('[aria-label=tried]:is(dialog[open], :popover-open)');
const button = (page: Page, name: string) =>
	tried(page).getByRole('button', { name, exact: true });

async function swipe(page: Page) {
	const box = (await button(page, 'handle').boundingBox())!;
	const x = box.x + box.width / 2;
	const y = box.y + box.height / 2;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x, y + 280, { steps: 8 });
	await page.mouse.up();
}

/** Makes each thing happen to the overlay that is open. */
const acts: Record<CloseSignal, (page: Page, overlay: Overlay) => Promise<unknown>> = {
	'user:escape': (page) => page.keyboard.press('Escape'),
	'user:close-button': (page) => button(page, 'close button').click(),
	'user:trigger': (page) => page.getByRole('button', { name: 'trigger' }).click(),
	'user:outside': (page) => page.mouse.click(400, 300),
	'user:swipe': swipe,
	'user:handle': (page) => button(page, 'handle').click(),
	// Playwright cannot make the gesture. This is the event that it causes.
	'browser:back': (page) =>
		page.evaluate(() =>
			[...document.querySelectorAll('dialog[open]')]
				.at(-1)
				?.dispatchEvent(new Event('cancel', { cancelable: true }))
		),
	'browser:closed': (page) =>
		tried(page).evaluate((element) =>
			element instanceof HTMLDialogElement ? element.close() : (element as HTMLElement).hidePopover()
		),
	'app:result': (page) => button(page, 'result').click(),
	'app:close': (page, overlay) => page.evaluate((name) => window.closing.close(name), overlay),
	'app:reopen': (page, overlay) => page.evaluate((name) => window.closing.open(name), overlay),
	'app:removed': (page) => page.evaluate(() => window.closing.unmount()),
	'layers:below-closed': (page) => page.evaluate(() => window.closing.closeBelow()),
	'layers:other-opened': (page) => page.evaluate(() => window.closing.openOther())
};

const isOptional = (rule: CloseRule) => rule === 'outsideClick' || rule === 'swipe';

for (const overlay of overlays) {
	for (const choice of ['close', 'stay'] as const) {
		const possible = signals.filter((signal) => {
			const rule: CloseRule = closeRules[signal][overlay];
			return choice === 'close' ? rule !== 'none' : isOptional(rule);
		});
		if (possible.length === 0) continue;
		test(`${overlay} closes as the table says, with ${choice}`, async ({ page }) => {
			for (const signal of possible) {
				const rule: CloseRule = closeRules[signal][overlay];
				await test.step(signal, async () => {
					// Only a dialog gets the gesture, so the popover is opened from one.
					const inDialog = signal === 'browser:back' && overlay === 'Popover';
					await page.goto(`/closing?choice=${choice}${inDialog ? '&in-dialog' : ''}`);
					await page.waitForFunction(() => window.closing);
					if (signal === 'layers:below-closed') {
						await page.evaluate(() => window.closing.openBelow());
						await expect(page.getByLabel('below')).toBeFocused();
					}
					if (inDialog) {
						await page.evaluate(() => window.closing.openOther());
						await expect(page.getByRole('dialog', { name: 'other' })).toBeVisible();
					}
					await page.evaluate((name) => window.closing.open(name), overlay);
					await expect(tried(page)).toBeVisible();
					await acts[signal](page, overlay);

					const log = () => page.evaluate(() => window.closing.log());
					const closes = rule === 'closes' || (isOptional(rule) && choice === 'close');
					if (!closes) {
						await page.waitForTimeout(100);
						expect(await log(), signal).toEqual([]);
						await expect(tried(page)).toHaveCount(1);
						return;
					}
					const told =
						overlay === 'AlertDialog'
							? `answer ${signal === 'app:result' ? 'action' : 'dismissed'}`
							: signal === 'app:result'
								? `${signal} saved`
								: signal;
					await expect.poll(log, signal).toEqual([told]);
					await expect(tried(page)).toHaveCount(signal === 'app:reopen' ? 1 : 0);
				});
			}
		});
	}
}
