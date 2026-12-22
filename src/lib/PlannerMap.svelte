<script lang="ts">
	import { Avatar } from 'flowbite-svelte';
	import type { Feature, LineString } from 'geojson';
	import type { GeoJSONSource, Map as MapboxMap, MarkerOptions } from 'mapbox-gl';
	import 'mapbox-gl/dist/mapbox-gl.css';
	import { onMount, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { ToggleControl } from './ToggleControl';
	import type { Accessory, Car, LngLat, Route } from './types';

	/** Map with the cars, the destination and the route. Mapbox GL JS is loaded in the browser only. */
	let {
		cars,
		accessories,
		accessToken,
		selectedCar = $bindable(),
		destination,
		route,
		onclick,
		onerror
	}: {
		cars: Car[];
		accessories: Accessory[];
		accessToken: string;
		selectedCar: Car;
		destination: LngLat | null;
		route: Route | null;
		onclick: (position: LngLat) => void;
		/** The map could not be loaded */
		onerror: (error: unknown) => void;
	} = $props();

	type Mapbox = (typeof import('mapbox-gl'))['default'];

	const INITIAL_CENTER: [number, number] = [11.583, 48.019];
	const ROUTE_LAYERS = [
		{ id: 'route-outward', color: '#2563eb', leg: 'outward' },
		{ id: 'route-return', color: '#dc2626', leg: 'return' }
	] as const;
	const ACCESSORY_MIN_ZOOM = 12; // accessory labels are hidden when zoomed out further

	let container: HTMLDivElement;
	// Set once the style has loaded
	let loaded = $state.raw<{ mapbox: Mapbox; map: MapboxMap }>();
	let is3D = $state(false); // flat by default, tilted with 3D buildings on demand
	let showAccessoryLabels = $state(true);

	const toggle3D = () => (is3D = !is3D);
	let control3D: ToggleControl | undefined;

	const isSamePlace = (a: LngLat, b: LngLat) => a.lng === b.lng && a.lat === b.lat;

	// One label per location
	let accessoryPlaces = $derived(
		Object.values(
			Object.groupBy(accessories, ({ coordinates: { lng, lat } }) => `${lng},${lat}`)
		).map((group = []) => ({
			label: group.map((a) => a.name).join(' · '),
			coordinates: group[0].coordinates,
			// Sit below the car's marker when both share a location
			offsetY: cars.some((car) => isSamePlace(car.coordinates, group[0].coordinates)) ? 32 : 0
		}))
	);

	onMount(() => {
		let map: MapboxMap | undefined;
		let destroyed = false;

		import('mapbox-gl')
			.then(({ default: mapbox }) => {
				if (!destroyed) map = createMap(mapbox);
			})
			.catch(onerror);

		return () => {
			destroyed = true;
			loaded = undefined;
			map?.remove();
		};
	});

	function createMap(mapbox: Mapbox): MapboxMap {
		mapbox.accessToken = accessToken;
		const map = new mapbox.Map({
			container,
			style: 'mapbox://styles/mapbox/standard',
			center: INITIAL_CENTER,
			zoom: 13,
			language: 'de',
			config: { basemap: { show3dObjects: false } }
		});
		control3D = new ToggleControl('3D', '3D-Ansicht', toggle3D);
		map.addControl(new mapbox.NavigationControl({ visualizePitch: true }), 'bottom-right');
		map.addControl(control3D, 'bottom-right');
		map.on('style.load', () => {
			for (const { id, color } of ROUTE_LAYERS) {
				map.addSource(id, { type: 'geojson', data: lineString([]) });
				map.addLayer({
					id,
					type: 'line',
					source: id,
					slot: 'middle',
					layout: { 'line-cap': 'round', 'line-join': 'round' },
					paint: { 'line-color': color, 'line-width': 5, 'line-opacity': 0.9 }
				});
			}
			loaded = { mapbox, map };
		});
		map.on('zoom', () => (showAccessoryLabels = map.getZoom() >= ACCESSORY_MIN_ZOOM));
		map.on('click', (e) => {
			// Clicks on car markers select the car (see carMarker()) and must not move the destination
			if ((e.originalEvent.target as Element).closest('.mapboxgl-marker')) return;
			onclick({ lng: e.lngLat.lng, lat: e.lngLat.lat });
		});
		return map;
	}

	$effect(() => {
		if (!loaded || !destination) return;
		const marker = new loaded.mapbox.Marker({ color: '#dc2626' })
			.setLngLat(destination)
			.addTo(loaded.map);
		return () => marker.remove();
	});

	// Draw the route and zoom to it
	$effect(() => {
		if (!loaded) return;
		const { mapbox, map } = loaded;
		for (const { id, leg } of ROUTE_LAYERS) {
			map.getSource<GeoJSONSource>(id)?.setData(lineString(route?.[leg].path ?? []));
		}
		if (!route) return;

		const bounds = new mapbox.LngLatBounds();
		for (const point of [...route.outward.path, ...route.return.path]) bounds.extend(point);
		// Keep the route clear of the panels, which sit left and right of the map on wide screens
		const wide = window.matchMedia('(min-width: 768px)').matches;
		map.fitBounds(bounds, {
			padding: wide ? { top: 60, bottom: 60, left: 530, right: 360 } : 50,
			duration: 1000
		});
	});

	// 3D mode: tilt the map and show 3D buildings, zooming in on the car if the map is too far out for them
	$effect(() => {
		control3D?.setPressed(is3D);
		if (!loaded) return;
		const { map } = loaded;
		map.setConfigProperty('basemap', 'show3dObjects', is3D);
		if (is3D) {
			const tooFarOut = map.getZoom() < 15;
			map.easeTo({
				pitch: 60,
				bearing: -20,
				...(tooFarOut ? { zoom: 16, center: untrack(() => selectedCar.coordinates) } : {}),
				duration: 1200
			});
		} else if (map.getPitch() !== 0) {
			map.easeTo({ pitch: 0, bearing: 0, duration: 800 });
		}
	});

	/** Turns the element into a marker on the map once the map is ready. */
	function marker(position: LngLat, options?: MarkerOptions): Attachment<HTMLElement> {
		return (element) => {
			if (!loaded) return;
			const mk = new loaded.mapbox.Marker({ ...options, element })
				.setLngLat(position)
				.addTo(loaded.map);
			return () => mk.remove();
		};
	}

	/**
	 * Selects the car on click. The click is handled natively because Svelte's
	 * delegated handlers run after the map has already seen the event and
	 * treated it as a map click.
	 */
	function selectOnClick(car: Car): Attachment<HTMLElement> {
		return (element) => {
			const select = (event: Event) => {
				event.stopPropagation();
				selectedCar = car;
			};
			element.addEventListener('click', select);
			return () => element.removeEventListener('click', select);
		};
	}

	function lineString(coordinates: [number, number][]): Feature<LineString> {
		return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } };
	}
</script>

<div bind:this={container} class="h-full w-full absolute inset-0 z-0"></div>

<!-- Markers, cars above accessories: the elements are moved onto the map once it is ready -->
<div class="hidden">
	{#each accessoryPlaces as place (place.label)}
		<!-- Ignores the pointer, so clicks reach the map below -->
		<div
			class="pointer-events-none!"
			{@attach marker(place.coordinates, { offset: [0, place.offsetY] })}
		>
			<span
				class="block rounded-full bg-black/50 px-1.5 py-0.5 text-[10px] leading-none text-white transition-opacity {showAccessoryLabels
					? 'opacity-80'
					: 'opacity-0'}"
			>
				{place.label}
			</span>
		</div>
	{/each}
	{#each cars as car (car.model)}
		<button
			type="button"
			class="cursor-pointer rounded-full"
			title={car.model}
			aria-label={car.model}
			{@attach marker(car.coordinates)}
			{@attach selectOnClick(car)}
		>
			<Avatar
				src={car.imageURL}
				size="md"
				border
				class={[
					'object-cover',
					car.model === selectedCar.model && 'ring-yellow-400 dark:ring-yellow-300'
				]}
			/>
		</button>
	{/each}
</div>
