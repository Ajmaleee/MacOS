<script lang="ts">
	import { preferences } from '🍎/state/preferences.svelte.ts';
	import { DAYS_OF_THE_WEEK } from './calendar-constants.ts';
	import { get_display_days } from './calendar-utils.ts';

	const { selected_date }: { selected_date: Date } = $props();

	const today = new Date();

	const display_days = $derived(get_display_days(selected_date));

	function is_today(date: number, is_this_month: boolean) {
		return (
			selected_date.getFullYear() === today.getFullYear() &&
			is_this_month &&
			selected_date.getMonth() === today.getMonth() &&
			date === today.getDate()
		);
	}

	function dayKey(date: number) {
		return [date, selected_date.getMonth()].join('-');
	}
</script>

<div class="container glass-regular glass-refract" class:dark={preferences.theme.scheme === 'dark'} style="--corner-radius: 0 0 12px 12px;">
	{#each DAYS_OF_THE_WEEK as day, i}
		<div class="weekday glass-text-secondary" class:weekend={[5, 6].includes(i)}>{day}</div>
	{/each}

	{#each display_days.days_in_prev_month as date (dayKey(date))}
		<div class="day glass-button glass-interactive spring-momentum" class:today={is_today(date, false)} style="--corner-radius: 8px;">
			<div class="date-number glass-text-tertiary" class:this-month={false}>{date}</div>
		</div>
	{/each}

	{#each display_days.days_in_this_month as date (dayKey(date))}
		<div class="day glass-button glass-interactive spring-momentum" class:today={is_today(date, true)} style="--corner-radius: 8px;">
			<div class="date-number glass-text-primary" class:this-month={true}>{date}</div>
		</div>
	{/each}

	{#each display_days.days_in_next_month as date (dayKey(date))}
		<div class="day glass-button glass-interactive spring-momentum" class:today={is_today(date, false)} style="--corner-radius: 8px;">
			<div class="date-number glass-text-tertiary" class:this-month={false}>{date}</div>
		</div>
	{/each}
</div>

<style>
	.container {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		grid-template-rows: 30px repeat(6, 1fr);

		flex-grow: 1;

		font-size: 0.95rem;

		padding: 0.75rem;

		background: var(--glass-regular-bg);
		backdrop-filter: blur(var(--glass-regular-blur)) saturate(var(--glass-regular-saturation));
		border: 1px solid var(--glass-regular-border);
		border-top: none;

		> div {
			padding: 0.5rem;
			text-align: right;
		}
	}

	.day {
		border: none;

		display: flex;
		justify-content: flex-end;
		align-items: flex-start;

		min-height: 0;

		background: transparent;
		color: var(--glass-text-primary);

		&.today {
			.date-number {
				background: var(--system-color-primary);
				color: var(--system-color-primary-contrast);
				box-shadow:
					0 0 12px var(--system-color-primary),
					0 0 24px var(--system-color-primary);
			}
		}
	}

	.date-number {
		--size: 2rem;

		height: var(--size);
		width: var(--size);

		line-height: var(--size);
		text-align: center;

		border-radius: 50%;

		display: flex;
		justify-content: center;
		align-items: center;

		font-weight: 500;
		transition:
			background-color var(--motion-duration-fast) var(--motion-easing-decelerate),
			color var(--motion-duration-fast) var(--motion-easing-decelerate),
			transform var(--motion-duration-fast) var(--motion-easing-spring-bouncy);
	}

	.weekday,
	.weekend {
		border-bottom: 1px solid var(--glass-regular-border);

		padding: 0.5rem;
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.weekend {
		color: var(--glass-text-secondary);
	}
</style>