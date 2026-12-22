import { sentrySvelteKit } from '@sentry/sveltekit/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sentrySvelteKit({
			org: 'geoextra',
			project: 'autoteiler-planner'
		}),
		tailwindcss(),
		sveltekit({
			adapter: adapter(),
			// Serve the entire app in a single HTML file
			output: {
				bundleStrategy: 'inline'
			}
		})
	],
	build: {
		assetsInlineLimit: Infinity
	}
});
