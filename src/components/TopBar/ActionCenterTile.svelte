<script lang="ts">
	import type { Snippet } from 'svelte';

	const {
		grid,
		role,
		onclick,
		onkeyup,
		children,
	}: {
		role?: 'button' | 'link' | 'region';
		grid: [rowStart: number, rowSpan: number];
		children?: Snippet;
		onclick?: (e: MouseEvent) => void;
		onkeyup?: (e: KeyboardEvent) => void;
	} = $props();

	const [rowStart, rowSpan] = $derived(grid);
</script>

<button
	class="container glass-button glass-interactive spring-momentum"
	style:grid-row="{rowStart} / span {rowSpan}"
	tabindex={role === 'button' ? 0 : -1}
	{onclick}
	{onkeyup}
	{role}
	style="--corner-radius: 10px;"
>
	{@render children?.()}
</button>

<style>
	.container {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		align-items: flex-start;
		justify-content: center;

		border-radius: inherit;

		font-size: 0.8rem;
		font-weight: 500;
		font-family: var(--system-font-family);
		color: var(--glass-text-primary);
		text-align: start;
		width: 100%;
		padding: 0.5rem;

		&:focus-visible {
			outline: none;
			box-shadow:
				0 0 0 2px rgba(10, 132, 255, 0.4),
				0 0 0 4px rgba(255, 255, 255, 0.1);
		}
	}
</style>