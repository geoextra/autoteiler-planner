<script lang="ts">
	import { Accordion, AccordionItem } from 'flowbite-svelte';
	import type { Snippet } from 'svelte';

	/** Collapsible glass panel on top of the map. */
	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<Accordion
	class="bg-black/60 backdrop-blur-lg rounded-2xl outline-2 outline-white shadow-2xl"
	flush
>
	<AccordionItem
		open
		class="rounded-2xl"
		classes={{
			button: 'bg-yellow-400/30 px-4 py-3 outline-2 rounded-t-xl',
			content: 'border-0 p-4'
		}}
	>
		{#snippet header()}
			<div class="text-white font-medium">{title}</div>
		{/snippet}
		{@render children()}
	</AccordionItem>
</Accordion>
