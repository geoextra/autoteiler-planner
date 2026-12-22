import { expect, test, type Page } from '@playwright/test';

const emptyStyle = { version: 8, sources: {}, layers: [] };
const roundTrip = (km: number) => ({
	code: 'Ok',
	routes: [
		{
			legs: [1, 2].map(() => ({
				distance: (km / 2) * 1000,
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
			}))
		}
	]
});
let directions: object;

// Mapbox is mocked so that the tests need neither a token nor the network
test.beforeEach(async ({ page }) => {
	directions = roundTrip(20);
	await page.route(/https:\/\/.*(mapbox\.com|sentry\.io)\//, (route) => {
		const url = route.request().url();
		if (url.includes('/styles/v1/')) return route.fulfill({ json: emptyStyle });
		if (url.includes('/directions/')) return route.fulfill({ json: directions });
		return route.fulfill({ json: { features: [], suggestions: [] } });
	});
	await page.goto('/');
	await page.locator('.mapboxgl-marker').first().waitFor();
});

test('embeds all photos and crops them instead of stretching them', async ({ page }) => {
	const photos = page.locator('img');
	// 7 cars as marker and card, 3 accessories; the mobile dropdown is closed
	await expect(photos).toHaveCount(17);
	for (const photo of await photos.all()) {
		await expect(photo).toHaveAttribute('src', /^data:image\/webp;base64,/);
		await expect(photo).toHaveCSS('object-fit', 'cover');
	}
	const marker = page.locator('.mapboxgl-marker[title="Opel Astra Kombi"] img');
	const { width, height } = (await marker.boundingBox())!;
	expect(width).toBe(height);
	expect(await marker.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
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

/** A spot on the map without panels or markers */
const clickMap = (page: Page) => page.mouse.click(900, 600);

test('calculates the cost for the selected car', async ({ page }) => {
	await clickMap(page);
	// 20 km × 0.40 € + 2 started hours × 1 €
	await expect(page.getByText('10,00 €')).toBeVisible();
	await expect(page.getByText('Zurück um ca. 10:20 Uhr')).toBeVisible();

	await page.getByRole('button', { name: /Toyota Aygo X Klein/ }).click();
	await expect(page.getByText('8,00 €', { exact: true })).toBeVisible();
});

test('suggests charging only for long trips with the electric car', async ({ page }) => {
	const hint = page.getByText('Ladepause');
	directions = roundTrip(200);
	await clickMap(page);
	await expect(page.getByText('Gesamtkosten')).toBeVisible();
	await expect(hint).toBeHidden();
	await page.getByRole('button', { name: /e-C3 Klein/ }).click();
	await expect(hint).toBeVisible();
});

test('says so when there is no route, and recovers', async ({ page }) => {
	directions = { code: 'NoRoute', message: 'No route found', routes: [] };
	await clickMap(page);
	await expect(page.getByRole('alert')).toContainText('keine Route');
	await expect(page.getByText('Fahrtdetails')).toBeHidden();
	directions = roundTrip(20);
	await page.mouse.click(950, 650);
	await expect(page.getByText('Fahrtdetails')).toBeVisible();
	await expect(page.getByRole('alert')).toBeEmpty();
});
