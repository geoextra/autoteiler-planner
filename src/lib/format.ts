export function formatDistance(km: number): string {
	return `${km.toFixed(1).replace('.', ',')} km`;
}

export function formatPrice(price: number): string {
	return `${price.toFixed(2).replace('.', ',')} €`;
}

export function formatMinutes(minutes: number): string {
	return `${Math.round(minutes)} min`;
}

/** Clock time for minutes since midnight, e.g. `09:05 Uhr`; later days are marked `(+1 Tag)`. */
export function formatClock(minutes: number): string {
	const rounded = Math.round(minutes);
	const days = Math.floor(rounded / (24 * 60));
	const hours = Math.floor(rounded / 60) % 24;
	const time = [hours, rounded % 60].map((n) => String(n).padStart(2, '0')).join(':');
	return `${time} Uhr${days ? ` (+${days} ${days === 1 ? 'Tag' : 'Tage'})` : ''}`;
}
