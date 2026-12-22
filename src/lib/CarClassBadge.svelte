<script lang="ts">
	import { Badge } from 'flowbite-svelte';
	import type { CarClass } from './types';

	let { carClass, class: className = '' }: { carClass: CarClass; class?: string } = $props();
</script>

<Badge
	color="gray"
	class="bg-black/60 backdrop-blur-sm text-white border border-white/20 {className}"
>
	{carClass}
</Badge>
