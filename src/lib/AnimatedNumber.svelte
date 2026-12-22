<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';

	/** Number that counts up or down to its new value. */
	let { value, format }: { value: number; format: (value: number) => string } = $props();

	const tween = new Tween(0, { duration: 800, easing: cubicOut });
	$effect(() => {
		tween.target = value;
	});
</script>

{format(tween.current)}
