<script lang="ts">
	import { untrack } from 'svelte';
	import { fly } from 'svelte/transition';
	import AccessoryList from './AccessoryList.svelte';
	import CarPicker from './CarPicker.svelte';
	import defaultCars from './cars.json';
	import DestinationSearch from './DestinationSearch.svelte';
	import { fetchRoundTrip, reverseGeocode } from './mapbox';
	import Panel from './Panel.svelte';
	import PlannerMap from './PlannerMap.svelte';
	import TripDetails from './TripDetails.svelte';
	import type { Accessory, Car, LngLat, Route } from './types';

	/**
	 * Trip cost planner: a Mapbox map with the club's cars that calculates the
	 * cost of a trip. Fills its container, so give the parent element a height.
	 */
	let {
		cars = defaultCars as Car[],
		accessories = [],
		accessToken
	}: { cars?: Car[]; accessories?: Accessory[]; accessToken: string } = $props();

	let selectedCar = $state.raw(untrack(() => cars[0]));
	let destination = $state.raw<LngLat | null>(null);
	let placeName = $state('');
	let route = $state.raw<Route | null>(null);
	let errorMessage = $state('');

	// Kept here so that they survive when the details are hidden
	let startTime = $state('09:00');
	let hoursAtDestination = $state<number | null>(1);

	async function setDestination(position: LngLat, name?: string) {
		destination = position;
		placeName = name ?? '';
		if (name !== undefined) return;
		try {
			const found = await reverseGeocode(position, accessToken);
			if (destination === position) placeName = found;
		} catch (error) {
			console.error(error); // the name is optional
		}
	}

	// Calculate the route when the car or the destination changes
	$effect(() => {
		if (!destination) return;
		const request = new AbortController();
		fetchRoundTrip(selectedCar.coordinates, destination, accessToken, request.signal).then(
			(result) => {
				if (request.signal.aborted) return;
				route = result;
				errorMessage = '';
			},
			(error) => {
				if (request.signal.aborted) return;
				console.error('Route calculation failed:', error);
				route = null;
				errorMessage = 'Für dieses Ziel konnte keine Route berechnet werden.';
			}
		);
		return () => request.abort();
	});

	function handleMapError(error: unknown) {
		console.error('Loading the map failed:', error);
		errorMessage = 'Die Karte konnte nicht geladen werden. Bitte lade die Seite neu.';
	}
</script>

<div class="relative h-full w-full overflow-hidden dark">
	<PlannerMap
		{cars}
		{accessories}
		{accessToken}
		bind:selectedCar
		{destination}
		{route}
		onclick={setDestination}
		onerror={handleMapError}
	/>

	<div class="absolute inset-0 z-10 p-4 space-y-4 md:p-0 pointer-events-none overflow-y-auto">
		<div class="md:absolute md:left-4 md:top-4 w-full md:w-[490px] pointer-events-auto">
			<Panel title="Fahrt planen">
				<div class="flex flex-col space-y-2">
					<div class="text-sm font-medium text-white/90">Wähle dein Fahrzeug:</div>
					<CarPicker {cars} bind:selected={selectedCar} />

					<div class="text-sm font-medium text-white/90">Ziel eingeben:</div>
					<DestinationSearch
						{accessToken}
						proximity={selectedCar.coordinates}
						onselect={setDestination}
					/>
					<div role="alert">
						{#if errorMessage}
							<p class="rounded-lg bg-red-700/80 p-2.5 text-sm text-white">{errorMessage}</p>
						{/if}
					</div>

					{#if accessories.length}
						<AccessoryList {accessories} />
					{/if}
				</div>
			</Panel>
		</div>

		{#if route}
			<div
				transition:fly={{ x: 300, duration: 500, opacity: 1 }}
				class="w-full md:w-[320px] md:absolute md:right-4 md:top-4 pointer-events-auto"
			>
				<Panel title="Fahrtdetails">
					<TripDetails
						car={selectedCar}
						{route}
						{placeName}
						bind:startTime
						bind:hoursAtDestination
					/>
				</Panel>
			</div>
		{/if}
	</div>
</div>
