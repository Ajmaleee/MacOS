<script lang="ts">
	import type { Snippet } from 'svelte';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const {
		grid,
		children,
	}: {
		grid: [[columnStart: number, columnSpan: number], [rowStart: number, rowSpan: number]];
		children: Snippet;
	} = $props();

	const [[columnStart, columnSpan], [rowStart, rowSpan]] = $derived(grid);
</script>

<section
	class="container glass-regular glass-refract glass-chromatic glass-specular spring-critical"
	class:dark={preferences.theme.scheme === 'dark'}
	style:grid-column="{columnStart} / span {columnSpan}"
	style:grid-row="{rowStart} / span {rowSpan}"
	style="--corner-radius: 12px;"
>
	{@render children?.()}
</section>

<style>
	.container {
		display: grid;
		grid-auto-rows: 1fr;
		gap: 0.25rem;

		position: relative;

		padding: 0.75rem;

		border-radius: 0.75rem;
	}
</style>