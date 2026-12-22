import citroenEC3 from './images/cars/citroen-e-c3.webp';
import daciaJogger from './images/cars/dacia-jogger.webp';
import daciaLodgy from './images/cars/dacia-lodgy.webp';
import opelAstra from './images/cars/opel-astra.webp';
import skodaFabia from './images/cars/skoda-fabia.webp';
import toyotaAygoX from './images/cars/toyota-aygo-x.webp';
import toyotaProaceCity from './images/cars/toyota-proace-city.webp';
import type { Car } from './types';

/** The club's cars. The photos are embedded into the app, so keep them small (480 × 270 px). */
export const cars: Car[] = [
	{
		model: 'Dacia Jogger',
		address: 'Hinteres Gleißental 19, Oberhaching',
		imageURL: daciaJogger,
		coordinates: {
			lat: 48.014879,
			lng: 11.5911
		},
		carClass: 'Mittel'
	},
	{
		model: 'Skoda Fabia',
		address: 'Parkplatz beim Forstner Bürgersaal, Kybergstr. 2, Oberhaching',
		imageURL: skodaFabia,
		coordinates: {
			lat: 48.025751,
			lng: 11.594635
		},
		carClass: 'Kompakt'
	},
	{
		model: 'Toyota Proace City',
		address: 'Hubertusstr. 11, Oberhaching',
		imageURL: toyotaProaceCity,
		coordinates: {
			lat: 48.020226,
			lng: 11.5875
		},
		carClass: 'Mittel'
	},
	{
		model: 'Toyota Aygo X',
		address: 'Laufzorner Str. 11, Oberhaching',
		imageURL: toyotaAygoX,
		coordinates: {
			lat: 48.022371,
			lng: 11.579121
		},
		carClass: 'Klein'
	},
	{
		model: 'Dacia Lodgy',
		address: 'Ringstraße 129, Oberhaching',
		imageURL: daciaLodgy,
		coordinates: {
			lat: 48.021462,
			lng: 11.572164
		},
		carClass: 'Mittel'
	},
	{
		model: 'Citroën e-C3',
		address: 'Unterfeld 29, Oberhaching',
		imageURL: citroenEC3,
		coordinates: {
			lat: 48.013437,
			lng: 11.594577
		},
		carClass: 'Klein',
		rangeKm: 180
	},
	{
		model: 'Opel Astra Kombi',
		address: 'Franz-Josef-Strauß-Str. 8, Oberhaching',
		imageURL: opelAstra,
		coordinates: {
			lat: 48.02585,
			lng: 11.575221
		},
		carClass: 'Mittel'
	}
];
