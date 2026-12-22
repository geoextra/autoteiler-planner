# Autoteiler Planner

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```bash
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```bash
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## Embedding the planner elsewhere

`src/lib/Planner.svelte` is a self-contained Svelte 5 component. It takes `cars` (see `src/lib/cars.ts`
for the shape) and `accessToken` (a public Mapbox token, `pk.…`) as props and fills its parent element, so
give that element a height. The map is Mapbox GL JS with the Standard style; places are found with the
Search Box component and routes come from the Directions API, so the token needs those scopes (the default
public scopes suffice). The optional `accessories` prop (see `src/lib/accessories.ts`)
lists the trailer and equipment for information only. Set `PUBLIC_MAPBOX_ACCESS_TOKEN` in `.env` to run the standalone app. Prices per car class are configured in `src/lib/pricing.json`. The route in `src/routes`
is a thin page around it; the AUTOteiler website renders the same component as an Astro island.

## Traffic

`/` and `/embed` each return the entire app in a single HTML file (about 840 KB compressed). `static/404.html`
makes Cloudflare Pages answer all other URLs with a small 404 page; without it, Pages serves the whole app for
every URL that bots try. The photos in `src/lib/images` are embedded as base64 and count towards every page load,
so scale them down to their display size first (cars 480 × 270 px, accessories 96 × 96 px).

## Tests

`npm run test:unit` checks the price calculation, `npm run test:e2e` runs the planner in a browser with Mapbox
mocked. The build needs `PUBLIC_MAPBOX_ACCESS_TOKEN` to be set, but for the tests any value will do.
