import { expect, test } from '@playwright/test';
import cars from '../src/lib/cars.json' with { type: 'json' };
import accessories from '../src/lib/accessories.json' with { type: 'json' };

const emptyStyle = { version: 8, sources: {}, layers: [] };
const legs = [1, 2].map(() => ({
	distance: 10000,
	duration: 600,
	steps: [
		{
			geometry: {
				coordinates: [
					[11.58, 48.02],
					[11.59, 48.03]
				]
			}
		}
	]
}));

// Mapbox is mocked so that the tests need neither a token nor the network
test.beforeEach(async ({ page }) => {
	await page.route(/https:\/\/.*(mapbox\.com|sentry\.io)\//, (route) => {
		const url = route.request().url();
		if (url.includes('/styles/v1/')) return route.fulfill({ json: emptyStyle });
		if (url.includes('/directions/'))
			return route.fulfill({ json: { code: 'Ok', routes: [{ legs }] } });
		return route.fulfill({ json: { features: [], suggestions: [] } });
	});
	await page.goto('/');
});

test('serves all photos itself', async ({ page, request }) => {
	for (const { imageURL } of [...cars, ...accessories]) {
		expect(imageURL).toMatch(/^\//);
		const response = await request.get(imageURL);
		expect(response.headers()['content-type']).toBe('image/webp');
	}
	for (const car of cars) await expect(page.getByAltText(car.model)).toBeVisible();
});

test('destination input has light text, also when focused', async ({ page }) => {
	const input = page.getByPlaceholder('Adresse oder Ort');
	await expect(input).toHaveCSS('color', 'rgb(255, 255, 255)');
	await input.fill('Marienplatz');
	await expect(input).toBeFocused();
	await expect(input).toHaveCSS('color', 'rgb(255, 255, 255)');
	await expect(input).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('accessories are collapsed and clicks on their map label set the destination', async ({
	page
}) => {
	await expect(page.getByText('Thule Pacific 500')).toBeHidden();
	const label = page.locator('.mapboxgl-marker', { hasText: 'Anhänger · Dachbox' });
	await expect(label).toBeVisible();
	const box = (await label.boundingBox())!;
	await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
	await expect(page.getByText('Fahrtdetails')).toBeVisible();
	await expect(page.getByText('Gesamtkosten')).toBeVisible();
});
