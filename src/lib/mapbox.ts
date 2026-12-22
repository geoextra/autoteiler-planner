import type { LngLat, Route, RouteLeg } from './types';

/** Requests to the Mapbox web services. */

interface PlaceProperties {
	name?: string;
	context?: { place?: { name?: string } };
}

interface DirectionsLeg {
	distance: number; // m
	duration: number; // s
	steps: { geometry: { coordinates: [number, number][] } }[];
}

interface DirectionsResponse {
	code: string;
	message?: string;
	routes?: { legs: DirectionsLeg[] }[];
}

export function formatPlace({ name, context }: PlaceProperties): string {
	const place = context?.place?.name;
	return [name, place !== name && place].filter(Boolean).join(', ');
}

/** Name of the place at a position, or an empty string if there is none. */
export async function reverseGeocode(position: LngLat, accessToken: string): Promise<string> {
	const params = new URLSearchParams({
		longitude: String(position.lng),
		latitude: String(position.lat),
		language: 'de',
		types: 'address,street,place',
		limit: '1',
		access_token: accessToken
	});
	const response = await fetch(`https://api.mapbox.com/search/geocode/v6/reverse?${params}`);
	if (!response.ok) throw new Error(`Reverse geocoding failed: ${response.status}`);
	const data: { features: { properties: PlaceProperties }[] } = await response.json();
	return data.features[0] ? formatPlace(data.features[0].properties) : '';
}

function toRouteLeg(leg: DirectionsLeg): RouteLeg {
	return {
		distance: leg.distance / 1000,
		duration: leg.duration / 60,
		path: leg.steps.flatMap((step) => step.geometry.coordinates)
	};
}

/** Driving route from the origin to the destination and back. */
export async function fetchRoundTrip(
	origin: LngLat,
	destination: LngLat,
	accessToken: string,
	signal?: AbortSignal
): Promise<Route> {
	const waypoints = [origin, destination, origin].map(({ lng, lat }) => `${lng},${lat}`).join(';');
	const params = new URLSearchParams({
		geometries: 'geojson',
		overview: 'full',
		steps: 'true',
		language: 'de',
		access_token: accessToken
	});
	const response = await fetch(
		`https://api.mapbox.com/directions/v5/mapbox/driving/${waypoints}?${params}`,
		{ signal }
	);
	const data: DirectionsResponse = await response.json();
	const legs = data.routes?.[0]?.legs;
	if (data.code !== 'Ok' || legs?.length !== 2) {
		throw new Error(data.message ?? `No route found: ${data.code}`);
	}
	return { outward: toRouteLeg(legs[0]), return: toRouteLeg(legs[1]) };
}
