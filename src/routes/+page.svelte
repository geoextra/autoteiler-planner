<script lang="ts">
	import { PUBLIC_MAPBOX_ACCESS_TOKEN } from '$app/env/public';
	import { accessories } from '#lib/accessories.ts';
	import Planner from '#lib/Planner.svelte';
</script>

<svelte:head>
	<title>Autoteiler Planer</title>
</svelte:head>

<div class="h-screen w-full">
	<Planner {accessories} accessToken={PUBLIC_MAPBOX_ACCESS_TOKEN} />
</div>
