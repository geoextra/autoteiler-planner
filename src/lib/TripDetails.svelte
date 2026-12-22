<script lang="ts">
	import AnimatedNumber from './AnimatedNumber.svelte';
	import { formatClock, formatDistance, formatMinutes, formatPrice } from './format';
	import pricing from './pricing.json';
	import { calculateTripCost, parseTime } from './tripCost';
	import type { Car, CarClass, CarClassPricing, Route, RouteLeg } from './types';

	let {
		car,
		route,
		placeName,
		startTime = $bindable(),
		hoursAtDestination = $bindable()
	}: {
		car: Car;
		route: Route;
		placeName: string;
		startTime: string;
		/** null while the input is empty */
		hoursAtDestination: number | null;
	} = $props();

	const inputClass =
		'flex-1 px-3 py-2 text-sm bg-black/30 text-white rounded border border-white/20 focus:outline-none focus:border-yellow-400/50 transition-colors';

	const DEFAULT_START = 9 * 60;
	let startMinutes = $derived(parseTime(startTime) ?? DEFAULT_START);
	let km = $derived(route.outward.distance + route.return.distance);
	let minutes = $derived(
		route.outward.duration + route.return.duration + Math.max(0, hoursAtDestination ?? 0) * 60
	);
	let cost = $derived(
		calculateTripCost(
			{ km, minutes, startMinutes },
			(pricing as Record<CarClass, CarClassPricing>)[car.carClass]
		)
	);
</script>

{#snippet legDetails(title: string, leg: RouteLeg)}
	<div class="border-t border-white/10 pt-3">
		<div class="font-medium mb-2 text-blue-100">{title}</div>
		<div class="grid grid-cols-2 gap-2 text-sm text-white/90">
			<div>
				Entfernung:
				<span class="font-medium">
					<AnimatedNumber value={leg.distance} format={formatDistance} />
				</span>
			</div>
			<div>
				Dauer:
				<span class="font-medium">
					<AnimatedNumber value={leg.duration} format={formatMinutes} />
				</span>
			</div>
		</div>
	</div>
{/snippet}

{#snippet costItem(title: string, value: number)}
	<div class="bg-white/10 rounded-lg p-3 shadow-inner">
		<div class="text-xs text-white/80">{title}</div>
		<div class="text-lg font-medium text-white/80">
			<AnimatedNumber {value} format={formatPrice} />
		</div>
	</div>
{/snippet}

<div class="space-y-2">
	<label class="flex items-center gap-3 bg-white/10 rounded-lg p-2.5 shadow-inner">
		<input type="time" bind:value={startTime} class={inputClass} />
		<span class="text-sm text-white/90">Startzeit</span>
	</label>

	{@render legDetails('Hinfahrt', route.outward)}

	<div class="border-t border-white/10 pt-3">
		<div class="font-medium mb-2 text-blue-100 truncate">
			Zeit {placeName ? 'in ' + placeName : 'am Zielort'}
		</div>
		<label class="flex items-center gap-3 bg-white/10 rounded-lg p-2.5 shadow-inner">
			<input type="number" min="0" step="0.5" bind:value={hoursAtDestination} class={inputClass} />
			<span class="text-sm text-white/90">Stunden</span>
		</label>
	</div>

	{@render legDetails('Rückfahrt', route.return)}
	<div class="text-sm text-white/90">
		Zurück um ca. <span class="font-medium">{formatClock(startMinutes + minutes)}</span>
	</div>

	{#if car.rangeKm && km > car.rangeKm}
		<p class="rounded-lg bg-yellow-400/20 p-2.5 text-xs text-white">
			Elektroauto: Im Winter reicht eine Ladung nur für ca. {car.rangeKm} km. Plane für diese Fahrt eine
			Ladepause ein.
		</p>
	{/if}

	<div class="border-t border-white/10 pt-3">
		<div class="font-medium mb-2 text-blue-100">Kostenberechnung</div>
		<div class="space-y-2">
			{@render costItem(`Kilometerkosten (${formatDistance(km)})`, cost.kmPrice)}
			{@render costItem(
				`Zeitkosten (${cost.dayHours} h ☀️ + ${cost.nightHours} h 🌙)`,
				cost.timePrice
			)}
			<div class="bg-yellow-400/30 rounded-lg p-4 mt-3 shadow-lg">
				<div class="text-xs text-white/90">Gesamtkosten</div>
				<div class="text-2xl font-medium text-white mt-0.5">
					<AnimatedNumber value={cost.total} format={formatPrice} />
				</div>
			</div>
		</div>
	</div>
</div>
