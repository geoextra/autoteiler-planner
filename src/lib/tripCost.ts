import type { CarClassPricing } from './types';

const DAY_RATE = 1; // € per hour, 08–20
const NIGHT_RATE = 0.2; // € per hour, 20–08
const DAY_START = 8;
const NIGHT_START = 20;
const REDUCED_RATE_FROM_KM = 200;

export interface TripCost {
	dayHours: number;
	nightHours: number;
	kmPrice: number;
	timePrice: number;
	total: number;
}

/** Minutes since midnight of an `HH:MM` string, or null if it is incomplete. */
export function parseTime(time: string): number | null {
	const match = /^(\d{1,2}):(\d{2})/.exec(time);
	return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/**
 * Cost of a trip. Every started hour is charged, at the day or night rate
 * depending on when it starts.
 */
export function calculateTripCost(
	trip: { km: number; minutes: number; startMinutes: number },
	pricing: CarClassPricing
): TripCost {
	const hours = Math.ceil(trip.minutes / 60);
	const startHour = Math.floor(trip.startMinutes / 60);

	let dayHours = 0;
	for (let i = 0; i < hours; i++) {
		const hour = (startHour + i) % 24;
		if (hour >= DAY_START && hour < NIGHT_START) dayHours++;
	}
	const nightHours = hours - dayHours;

	const kmPrice =
		Math.min(trip.km, REDUCED_RATE_FROM_KM) * pricing.upTo200km +
		Math.max(0, trip.km - REDUCED_RATE_FROM_KM) * pricing.above200km;
	const timePrice = dayHours * DAY_RATE + nightHours * NIGHT_RATE;

	return { dayHours, nightHours, kmPrice, timePrice, total: kmPrice + timePrice };
}
