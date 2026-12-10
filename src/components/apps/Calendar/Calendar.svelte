<script lang="ts">
	import { addMonths, format } from 'date-fns';
	import LeftArrow from '~icons/ic/round-chevron-left';
	import RightArrow from '~icons/ic/round-chevron-right';
	import { preferences } from '🍎/state/preferences.svelte.ts';
	import MonthView from './MonthView.svelte';

	const { view = 'month' }: { view?: 'year' | 'month' | 'week' | 'day' } = $props();

	let selected_date = $state(new Date());

	function goToToday() {
		selected_date = new Date();
	}

	function goPreviousMonth() {
		selected_date = addMonths(selected_date, -1);
	}

	function goNextMonth() {
		selected_date = addMonths(selected_date, 1);
	}
</script>

<section class="container glass-regular glass-refract glass-chromatic glass-specular" class:dark={preferences.theme.scheme === 'dark'} style="--corner-radius: 0 0 12px 12px;">
	<header class="app-window-drag-handle glass-window-titlebar glass-specular" style="--corner-radius: 12px 12px 0 0;"></header>

	<section class="main-area">
		<div class="calendar-header glass-thin glass-liquid-edge glass-specular spring-critical" style="--corner-radius: 10px;">
			<div>
				<span class="month glass-text-primary">{format(selected_date, 'MMMM')}</span>
				<span class="year glass-text-tertiary">{format(selected_date, 'yyyy')}</span>
			</div>

			<div class="control-buttons">
				<button class="glass-button glass-interactive spring-momentum" onclick={goPreviousMonth} style="--corner-radius: 8px;">
					<LeftArrow />
				</button>
				<button class="glass-button glass-interactive spring-momentum" onclick={goToToday} style="--corner-radius: 8px;">Today</button>
				<button class="glass-button glass-interactive spring-momentum" onclick={goNextMonth} style="--corner-radius: 8px;">
					<RightArrow />
				</button>
			</div>
		</div>

		{#if view === 'year'}
			<div class="glass-card" style="--corner-radius: 12px;"></div>
		{:else if view === 'month'}
			<MonthView {selected_date} />
		{:else if view === 'week'}
			<div class="glass-card" style="--corner-radius: 12px;"></div>
		{:else}
			<div class="glass-card" style="--corner-radius: 12px;"></div>
		{/if}
	</section>
</section>

<style>
	.container {
		--title-bar-height: 2.5rem;

		border-radius: inherit;

		overflow: hidden;

		display: flex;
		flex-direction: column;
	}

	.titlebar {
		padding: 0.5rem 0.75rem;

		width: 100%;
		height: var(--title-bar-height);

		position: absolute;
		top: 0;
		left: 0;
	}

	.main-area {
		color: var(--glass-text-primary);

		margin-top: var(--title-bar-height);

		height: calc(100% - var(--title-bar-height));
		width: 100%;

		overflow: hidden;

		display: flex;
		flex-direction: column;
		flex: 1;
	}

	.calendar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;

		padding: 0.75rem 1rem;
		margin: 1rem;

		background: var(--glass-thin-bg);
		backdrop-filter: blur(var(--glass-thin-blur)) saturate(var(--glass-thin-saturation));
		border: 1px solid var(--glass-thin-border);
	}

	.month {
		font-size: 1.5rem;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.year {
		font-size: 1rem;
		font-weight: 400;
		margin-left: 0.5rem;
	}

	.control-buttons {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.375rem;

		button {
			font-weight: 500;
			font-size: 0.85rem;
			height: 2rem;
			padding: 0 0.75rem;

			:global(svg) {
				font-size: 1.1rem;
			}
		}
	}
</style>