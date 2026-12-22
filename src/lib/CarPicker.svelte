<script lang="ts">
	import { Avatar, Button, Dropdown, DropdownItem } from 'flowbite-svelte';
	import { ChevronDownOutline, MapPinAltSolid } from 'flowbite-svelte-icons';
	import CarClassBadge from './CarClassBadge.svelte';
	import type { Car } from './types';

	let { cars, selected = $bindable() }: { cars: Car[]; selected: Car } = $props();

	let isDropdownOpen = $state(false);
</script>

<!-- Mobile: Dropdown -->
<div class="md:hidden">
	<Button class="w-full bg-black/30 border-white/20 hover:bg-white/10 text-white cursor-pointer">
		{selected.model}
		<CarClassBadge carClass={selected.carClass} class="text-xs mx-2" />
		<ChevronDownOutline class="ms-2 h-4 w-4" />
	</Button>
	<Dropdown
		bind:isOpen={isDropdownOpen}
		class="w-[95%] max-h-96 overflow-y-auto py-1 bg-gray-800 border-white/20"
	>
		{#each cars as car (car.model)}
			<DropdownItem
				class="flex items-center gap-3 text-base hover:bg-white/10 cursor-pointer {selected.model ===
				car.model
					? 'bg-yellow-400/20'
					: ''}"
				onclick={() => {
					selected = car;
					isDropdownOpen = false;
				}}
			>
				<Avatar
					src={car.imageURL}
					size="sm"
					class="object-cover ring-2 {selected.model === car.model
						? 'ring-yellow-400'
						: 'ring-white/20'}"
				/>
				<div class="flex flex-col">
					<span class="font-semibold text-white">{car.model}</span>
					<div class="flex items-center gap-2 text-xs text-gray-300">
						<CarClassBadge carClass={car.carClass} />
						<span class="flex items-center gap-1">
							<MapPinAltSolid class="h-3 w-3" />
							{car.address}
						</span>
					</div>
				</div>
			</DropdownItem>
		{/each}
	</Dropdown>
</div>

<!-- Desktop: Cards -->
<div class="relative hidden md:block">
	<div class="grid grid-cols-2 gap-2">
		{#each cars as car (car.model)}
			<button
				class="cursor-pointer group flex flex-col rounded-xl border-2 transition-all hover:scale-100 hover:shadow-lg {selected.model ===
				car.model
					? 'border-yellow-400 bg-white/10 shadow-2xl shadow-yellow-400/20'
					: 'border-white/20 bg-black/30 hover:border-white/40'}"
				aria-pressed={selected.model === car.model}
				onclick={() => (selected = car)}
			>
				<div class="relative w-full h-28 overflow-hidden rounded-xl">
					<img
						src={car.imageURL}
						alt={car.model}
						class="w-full h-full object-cover transition-transform group-hover:scale-105"
					/>
					<div
						class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
					></div>
					<div class="absolute top-2 right-2">
						<CarClassBadge carClass={car.carClass} />
					</div>
					<div class="absolute bottom-0 left-0 right-0 p-2 space-y-0.5">
						<div class="font-medium text-white">{car.model}</div>
						<div class="text-xs text-gray-300 flex items-center justify-center gap-1">
							<MapPinAltSolid class="h-3 w-3" />
							{car.address}
						</div>
					</div>
				</div>
			</button>
		{/each}
	</div>
</div>
