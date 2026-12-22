<script lang="ts">
	import type { MapboxSearchBox } from '@mapbox/search-js-web';
	import { onMount } from 'svelte';
	import { formatPlace } from './mapbox';
	import type { LngLat } from './types';

	/** Place search. Mapbox's search box is a custom element that is loaded in the browser only. */
	let {
		accessToken,
		proximity,
		onselect
	}: {
		accessToken: string;
		/** Places near this position are preferred */
		proximity: LngLat;
		onselect: (position: LngLat, name: string) => void;
	} = $props();

	let container: HTMLDivElement;
	let searchBox = $state.raw<MapboxSearchBox>();

	onMount(() => {
		let destroyed = false;
		import('@mapbox/search-js-web').then(({ MapboxSearchBox }) => {
			if (!destroyed) searchBox = createSearchBox(new MapboxSearchBox());
		}, console.error);
		return () => (destroyed = true);
	});

	function createSearchBox(search: MapboxSearchBox): MapboxSearchBox {
		search.accessToken = accessToken;
		search.placeholder = 'Adresse oder Ort';
		search.theme = {
			variables: {
				colorBackground: 'rgba(0, 0, 0, 0.4)',
				colorBackgroundHover: 'rgba(255, 255, 255, 0.1)',
				colorBackgroundActive: 'rgba(255, 255, 255, 0.15)',
				colorText: '#ffffff',
				colorPrimary: '#facc15',
				colorSecondary: 'rgba(255, 255, 255, 0.7)',
				borderRadius: '0.5rem',
				boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
				border: '1px solid rgba(255, 255, 255, 0.2)'
			},
			// The input's text colour is hardcoded to black in the component and ignores `colorText`
			cssText: `
				.Input, .Input:focus { color: #ffffff; caret-color: #ffffff; }
				.Input::placeholder { color: rgba(255, 255, 255, 0.7); opacity: 1; }
				.SearchIcon { fill: rgba(255, 255, 255, 0.7); }
				.Results { background: rgba(17, 24, 39, 0.95); backdrop-filter: blur(16px); }
			`
		};
		search.addEventListener('retrieve', (event) => {
			const feature = event.detail.features[0];
			if (!feature) return;
			const [lng, lat] = feature.geometry.coordinates;
			onselect({ lng, lat }, formatPlace(feature.properties));
		});
		// eslint-disable-next-line svelte/no-dom-manipulating -- custom element, not managed by Svelte
		container.append(search as unknown as Node);
		return search;
	}

	$effect(() => {
		if (!searchBox) return;
		searchBox.options = {
			language: 'de',
			country: 'DE',
			proximity: [proximity.lng, proximity.lat]
		};
	});
</script>

<!-- The minimum height keeps the panel from jumping while the search box loads -->
<div bind:this={container} class="min-h-[38px] rounded-lg shadow-xl"></div>
