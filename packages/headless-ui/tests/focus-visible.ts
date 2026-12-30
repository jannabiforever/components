// When each browser shows focus. `hover-focus.spec.ts` checks this against the real browsers, and
// RULES.md shows it.
import type { Page } from '@playwright/test';

export type Browser = 'chromium' | 'firefox' | 'webkit';
export type Shown = Record<Browser, boolean>;

const same = (shown: boolean): Shown => ({ chromium: shown, firefox: shown, webkit: shown });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

type Case = {
	readonly when: string;
	/** The start of the log lines of the element that ends up focused. */
	readonly prefix: string;
	readonly shown: Shown;
	readonly run: (page: Page) => Promise<void>;
};

export const focusCases: readonly Case[] = [
	{
		when: 'Tab moves focus to it',
		prefix: '',
		shown: same(true),
		run: (page) => page.keyboard.press('Tab')
	},
	{
		when: 'A mouse clicks a button',
		prefix: '',
		shown: same(false),
		run: (page) => button(page, 'Button').click()
	},
	{
		when: 'A mouse clicks a text field',
		prefix: 'field ',
		shown: same(true),
		run: (page) => page.getByLabel('Field').click()
	},
	{
		when: 'Focus was shown, then a mouse clicks the same button',
		prefix: '',
		shown: same(true),
		run: async (page) => {
			await page.keyboard.press('Tab');
			await button(page, 'Button').click();
		}
	},
	{
		when: '`focus()` with nothing focused before',
		prefix: '',
		shown: same(true),
		run: (page) => button(page, 'Button').evaluate((element) => element.focus())
	},
	{
		when: '`focus()` while focus is elsewhere and not shown',
		prefix: '',
		shown: same(false),
		run: async (page) => {
			await button(page, 'Inside').click();
			await button(page, 'Button').evaluate((element) => element.focus());
		}
	},
	{
		when: '`focus({ focusVisible: false })` after Tab',
		prefix: 'inner ',
		shown: same(false),
		run: async (page) => {
			await page.keyboard.press('Tab');
			await button(page, 'Inside').evaluate((element) =>
				element.focus({ focusVisible: false } as FocusOptions)
			);
		}
	},
	{
		when: 'A mouse clicks a button, then a letter or arrow key is pressed',
		prefix: '',
		shown: { chromium: true, firefox: false, webkit: true },
		run: async (page) => {
			await button(page, 'Button').click();
			await page.keyboard.press('ArrowDown');
		}
	},
	{
		when: 'A mouse clicks a button, then Shift is pressed',
		prefix: '',
		shown: { chromium: true, firefox: false, webkit: false },
		run: async (page) => {
			await button(page, 'Button').click();
			await page.keyboard.press('Shift');
		}
	},
	{
		when: 'A mouse click opens a dialog, which focuses its first button',
		prefix: 'dialog ',
		shown: { chromium: false, firefox: false, webkit: true },
		run: (page) => button(page, 'Open dialog').click()
	},
	{
		when: 'Escape closes that dialog, and focus returns to the opener',
		prefix: 'opener ',
		shown: { chromium: true, firefox: false, webkit: true },
		run: async (page) => {
			await button(page, 'Open dialog').click();
			await page.keyboard.press('Escape');
		}
	}
];
