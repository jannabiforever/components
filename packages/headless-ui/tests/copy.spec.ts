import { expect, test, type Page } from '@playwright/test';

/** Replaces the clipboard, so that the test decides when and how the browser answers. */
async function open(page: Page, clipboard: 'manual' | 'missing') {
	await page.addInitScript((kind) => {
		const writes: { text: string; written(): void; refused(): void }[] = [];
		Object.assign(window, { writes });
		const manual = {
			writeText: (text: string) =>
				new Promise<void>((written, refused) => writes.push({ text, written, refused }))
		};
		Object.defineProperty(navigator, 'clipboard', {
			value: kind === 'manual' ? manual : undefined
		});
	}, clipboard);
	await page.goto('/copy', { waitUntil: 'networkidle' });
}

const answer = (page: Page, index: number, how: 'written' | 'refused') =>
	page.evaluate(
		([index, how]) => {
			const { writes } = window as unknown as {
				writes: Record<'written' | 'refused', () => void>[];
			};
			writes[index]?.[how]();
		},
		[index, how] as const
	);

test('is copied once the browser says so, then idle again', async ({ page }) => {
	await open(page, 'manual');
	const state = page.getByTestId('state');
	await expect(state).toHaveText('idle');
	await page.getByRole('button').click();
	await expect(state).toHaveText('writing');
	await answer(page, 0, 'written');
	await expect(state).toHaveText('copied');
	await expect(state).toHaveText('idle');
});

test('says when the browser refuses', async ({ page }) => {
	await open(page, 'manual');
	await page.getByRole('button').click();
	await answer(page, 0, 'refused');
	await expect(page.getByTestId('state')).toHaveText('failed browser:refused');
	await expect(page.getByTestId('state')).toHaveText('idle');
});

test('says when there is no clipboard', async ({ page }) => {
	await open(page, 'missing');
	await page.getByRole('button').click();
	await expect(page.getByTestId('state')).toHaveText('failed browser:no-clipboard');
});

test('ignores the answer to an earlier copy', async ({ page }) => {
	await open(page, 'manual');
	await page.getByRole('button').click();
	await page.getByRole('button').click();
	await answer(page, 0, 'refused');
	await expect(page.getByTestId('state')).toHaveText('writing');
	await answer(page, 1, 'written');
	await expect(page.getByTestId('state')).toHaveText('copied');
});
