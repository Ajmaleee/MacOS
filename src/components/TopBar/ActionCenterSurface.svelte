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
	class="container"
	class:dark={preferences.theme.scheme === 'dark'}
	style:grid-column="{columnStart} / span {columnSpan}"
	style:grid-row="{rowStart} / span {rowSpan}"
>
	{@render children?.()}
</section>

<style>
	.container {
		display: grid;
		grid-auto-rows: 1fr;
		gap: 0.25rem;

		position: relative;

		padding: 0.5rem;

		border-radius: 1.3rem;
		background-color: hsla(var(--system-color-light-hsl), 0.38);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.4),
			0 1px 3px rgb(0 0 0 / 0.12);

	}
</style>
