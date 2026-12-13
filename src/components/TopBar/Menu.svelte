<script lang="ts">
	import { run_menu_action } from '🍎/helpers/menu-actions';
	import { glass } from '🍎/glass/glass';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const { menu }: { menu: any } = $props();
</script>

<section
	class="container glass-dense"
	class:dark={preferences.theme.scheme === 'dark'}
	use:glass={{ material: 'frosted', radius: 18, interactive: false }}
>
	{#each Object.entries(menu) as Array<[any, any]> as [key, val]}
		<button class="menu-item" onclick={() => run_menu_action(key, val.title)}>{val.title}</button>
		{#if val.breakAfter}
			<div class="divider"></div>
		{/if}
	{/each}
</section>

<style>
	.container {
		/* // Initial invisible border */
		--additional-box-shadow: 0 0 0 0 white;

		display: block;

		min-width: 16rem;
		width: max-content;

		padding: 0.5rem;

		position: relative;

		user-select: none;

		border-radius: 1.15rem;
		padding: 0.4rem;
	}

	.menu-item {
		--alpha: 1;

		display: flex;
		justify-content: flex-start;

		width: 100%;

		padding: 0.2rem 0.4rem;
		margin: 0.1rem;

		letter-spacing: 0.4px;
		font-weight: 400 !important;
		font-size: 0.9rem !important;

		border-radius: 0.7rem;
		padding: 0.3rem 0.7rem;

		transition: none;

		color: hsla(var(--system-color-dark-hsl), var(--alpha));

		&:disabled {
			--alpha: 0.5;
		}

		&:not(:disabled) {
			&:hover,
			&:focus-visible {
				background-color: var(--system-color-primary);
				color: var(--system-color-primary-contrast);
				font-weight: 500 !important;
			}
		}
	}

	.divider {
		width: 100%;
		height: 1px;

		background-color: hsla(var(--system-color-dark-hsl), 0.14);

		margin: 4px 0;
	}
</style>
