import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateTripCost, parseTime } from './tripCost.ts';

const klein = { upTo200km: 0.3, above200km: 0.2 };
const cost = (km: number, minutes: number, start: string) =>
	calculateTripCost({ km, minutes, startMinutes: parseTime(start)! }, klein);

test('charges every started hour at the day rate during the day', () => {
	const { dayHours, nightHours, timePrice } = cost(0, 122, '09:00');
	assert.deepEqual([dayHours, nightHours, timePrice], [3, 0, 3]);
});

test('splits trips across the evening and morning tariff change', () => {
	const evening = cost(0, 150, '18:30');
	assert.deepEqual([evening.dayHours, evening.nightHours], [2, 1]);
	const morning = cost(0, 132, '07:30');
	assert.deepEqual([morning.dayHours, morning.nightHours], [2, 1]);
});

test('handles trips longer than a day', () => {
	const { dayHours, nightHours } = cost(0, 48 * 60, '13:00');
	assert.deepEqual([dayHours, nightHours], [24, 24]);
});

test('reduces the price per km from km 201 on', () => {
	assert.equal(cost(200, 0, '09:00').kmPrice, 60);
	assert.equal(cost(300, 0, '09:00').kmPrice, 80);
});

test('parses times', () => {
	assert.equal(parseTime('09:30'), 570);
	assert.equal(parseTime(''), null);
});
