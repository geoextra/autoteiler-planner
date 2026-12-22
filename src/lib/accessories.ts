import anhaenger from './images/accessories/anhaenger.webp';
import dachbox from './images/accessories/dachbox.webp';
import fahrradtraeger from './images/accessories/fahrradtraeger.webp';
import type { Accessory } from './types';

/** Trailer and equipment. The photos are embedded into the app, so keep them small (96 × 96 px). */
export const accessories: Accessory[] = [
	{
		name: 'Anhänger',
		details: 'Hochplane, 230 × 125 cm, max. 616 kg Zuladung',
		address: 'Im Loh 61, Oberhaching',
		imageURL: anhaenger,
		coordinates: {
			lat: 48.037938,
			lng: 11.582548
		}
	},
	{
		name: 'Dachbox',
		details: 'Thule Pacific 500 mit Dachträger, 320 l, max. 50 kg',
		address: 'Im Loh 61, Oberhaching',
		imageURL: dachbox,
		coordinates: {
			lat: 48.037938,
			lng: 11.582548
		}
	},
	{
		name: 'Fahrradträger',
		details: 'für 3 Fahrräder, max. 60 kg',
		address: 'Hinteres Gleißental 19, Oberhaching',
		imageURL: fahrradtraeger,
		coordinates: {
			lat: 48.014879,
			lng: 11.5911
		}
	}
];
