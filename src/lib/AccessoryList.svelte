<script lang="ts">
	import type { Accessory } from './types';

	/** Collapsed list of the trailer and equipment, for information only. */
	let { accessories }: { accessories: Accessory[] } = $props();
</script>

<details class="text-xs text-white/70">
	<summary class="w-fit cursor-pointer hover:text-white">Anhänger & Zubehör</summary>
	<ul class="mt-2 space-y-2">
		{#each accessories as accessory (accessory.name)}
			<li class="flex items-center gap-2">
				<img
					src={accessory.imageURL}
					alt=""
					loading="lazy"
					class="h-8 w-8 shrink-0 rounded object-cover"
				/>
				<div>
					<span class="font-medium text-white/90">{accessory.name}</span>
					{#if accessory.details}<span>– {accessory.details}</span>{/if}
					<div>{accessory.address}</div>
				</div>
			</li>
		{/each}
	</ul>
</details>
