<script lang="ts">
	import { onMount } from 'svelte';

	import DarkMode from '~icons/gg/dark-mode';
	import CheckedIcon from '~icons/ic/outline-check';
	import TransitionMaskedIcon from '~icons/mdi/transition-masked';
	import NotchIcon from '~icons/pepicons/smartphone-notch';

	import { glass } from '🍎/glass/glass';
	import { colors } from '🍎/configs/theme/colors.config';
	import { wallpapers_config } from '🍎/configs/wallpapers/wallpaper.config';
	import { apps } from '🍎/state/apps.svelte.ts';
	import { should_show_notch } from '🍎/state/menubar.svelte';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	import ActionCenterSurface from './ActionCenterSurface.svelte';
	import ActionCenterTile from './ActionCenterTile.svelte';

	let {
		is_theme_warning_dialog_open: _is_theme_warning_dialog_open = $bindable(),
	}: { is_theme_warning_dialog_open: boolean } = $props();

	let containerEl: HTMLElement;

	function toggleTheme() {
		if (
			wallpapers_config[preferences.wallpaper.id].type === 'dynamic' &&
			preferences.wallpaper.canControlTheme
		) {
			_is_theme_warning_dialog_open = true;
			return;
		}

		preferences.theme.scheme = preferences.theme.scheme === 'light' ? 'dark' : 'light';
	}

	function toggleNotch() {
		should_show_notch.value = !should_show_notch.value;
	}

	function toggleMotionPreference() {
		preferences.reduced_motion = !preferences.reduced_motion;
	}

	function openWallpapersApp() {
		apps.open.wallpapers = true;
		apps.active = 'wallpapers';
	}

	onMount(() => containerEl?.focus());
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<section
	class="container glass-dense"
	class:dark={preferences.theme.scheme === 'dark'}
	tabindex={-1}
	bind:this={containerEl}
	use:glass={{ radius: 28, bezel: 22, strength: 20 }}
>
	<!-- Main controls: Wifi, Bluetooth, Airdrop -->
	<ActionCenterSurface
		grid={[
			[1, 6],
			[1, 2],
		]}
	>
		<ActionCenterTile grid={[1, 1]} onclick={toggleTheme}>
			<span class="toggle-icon" class:filled={preferences.theme.scheme === 'dark'}>
				<DarkMode />
			</span>
			Dark mode
		</ActionCenterTile>
	</ActionCenterSurface>

	<ActionCenterSurface
		grid={[
			[7, 6],
			[1, 2],
		]}
	>
		<ActionCenterTile grid={[1, 1]} onclick={toggleMotionPreference}>
			<span class="toggle-icon" class:filled={!preferences.reduced_motion}>
				<TransitionMaskedIcon />
			</span>
			Animations
		</ActionCenterTile>
	</ActionCenterSurface>

	<ActionCenterSurface
		grid={[
			[1, 12],
			[3, 2],
		]}
	>
		<ActionCenterTile grid={[1, 1]} role="region">
			<div class="color-picker">
				<p>System Color</p>
				<div class="color-palette">
					{#each Object.keys(colors) as colorID}
						{@const { contrastHsl, hsl } = colors[colorID][preferences.theme.scheme]}

						<button
							style:--color-hsl={hsl}
							style:--color-contrast-hsl={contrastHsl}
							onclick={() => (preferences.theme.primaryColor = colorID)}
						>
							{#if preferences.theme.primaryColor === colorID}
								<CheckedIcon />
							{/if}
						</button>
					{/each}
				</div>
			</div>
		</ActionCenterTile>
	</ActionCenterSurface>

	<ActionCenterSurface
		grid={[
			[1, 12],
			[5, 3],
		]}
	>
		<ActionCenterTile grid={[1, 1]} onclick={openWallpapersApp}>
			<div class="wallpaper-tile">
				<img
					class="wallpaper-thumbnail"
					src={wallpapers_config[preferences.wallpaper.id].thumbnail}
					alt="Current wallpaper"
				/>

				<div class="wallpaper-info">
					<h3>{wallpapers_config[preferences.wallpaper.id].name}</h3>
					<p>{wallpapers_config[preferences.wallpaper.id].type} wallpaper</p>
				</div>
			</div>
		</ActionCenterTile>
	</ActionCenterSurface>

	<ActionCenterSurface
		grid={[
			[1, 12],
			[10, 2],
		]}
	>
		<ActionCenterTile grid={[1, 1]} role="region">
			<div class="look-picker">
				<p>Liquid Glass</p>
				<div class="segmented">
					{#each ['clear', 'regular', 'tinted'] as look}
						<button
							class:on={(preferences.glass_look ?? 'regular') === look}
							onclick={() => (preferences.glass_look = look as any)}>{look}</button
						>
					{/each}
				</div>
			</div>
		</ActionCenterTile>
	</ActionCenterSurface>

	<ActionCenterSurface
		grid={[
			[1, 12],
			[8, 2],
		]}
	>
		<ActionCenterTile grid={[1, 1]} onclick={toggleNotch}>
			<div class="notch-tile">
				<span class="toggle-icon" class:filled={should_show_notch.value}>
					<NotchIcon />
				</span>
				Notch
			</div>
		</ActionCenterTile>
	</ActionCenterSurface>
</section>

<style>
	.container {
		--border-size: 0;

		display: grid;
		grid-template-columns: repeat(12, 1fr);
		grid-auto-rows: minmax(1.55rem, auto);
		gap: 0.75rem;

		width: 19.5rem;

		padding: 0.75rem;

		position: relative;

		user-select: none;

		border-radius: 1.8rem;
	}

	.toggle-icon {
		--size: 1.7rem;

		--bgcolor: var(--system-color-dark-hsl);
		--bgalpha: 0.1;

		--svgcolor: var(--system-color-light-contrast-hsl);
		--svgalpha: 0.9;

		height: var(--size) !important;
		width: var(--size);

		padding: 0;

		display: flex;
		justify-content: center;
		place-items: center;

		border-radius: 50%;

		background-color: hsla(var(--bgcolor), var(--bgalpha));

		transition:
			box-shadow 100ms ease,
			background-color 150ms ease;

		:global(svg) {
			color: hsla(var(--svgcolor), var(--svgalpha));
		}

		&:focus-visible {
			box-shadow: 0 0 0 0.25rem hsla(var(--bgcolor), 0.4);
		}

		&.filled {
			--bgcolor: var(--system-color-primary-hsl);
			--bgalpha: 1;

			--svgcolor: var(--system-color-primary-contrast-hsl);
			--svgalpha: 1;
		}
	}

	.wallpaper-tile {
		height: 100%;
		width: 100%;

		display: grid;
		grid-template-columns: auto 1fr;
		gap: 1rem;
		align-items: center;

		padding: 0.25rem 0 0.25rem 0.25rem;

		img {
			aspect-ratio: 1 / 1;
			height: 4.5rem;

			object-fit: cover;

			border-radius: 0.9rem;
		}

		h3 {
			width: 100%;

			font-size: 1rem;
			line-height: 1.618;
		}

		p {
			text-transform: capitalize;
			font-size: 0.8rem;
			font-weight: 400;
		}
	}

	.color-picker {
		height: max-content;
		width: 100%;

		display: grid;
		gap: 0.5rem;

		padding: 0.25rem;

		.color-palette {
			margin-top: 0.5rem;

			display: flex;
			justify-content: space-between;

			width: 100%;

			button {
				height: 1.4rem;
				width: 1.4rem;

				color: hsl(var(--color-contrast-hsl));

				border-radius: 50%;

				background-color: hsl(var(--color-hsl));

				transition: box-shadow 200ms ease-in;

				&:hover,
				&:focus-visible {
					box-shadow: 0 0 0 0.2rem hsla(var(--color-hsl), 0.25);
				}
			}
		}
	}

	.look-picker {
		width: 100%;
		display: grid;
		gap: 0.45rem;
		padding: 0.15rem 0.25rem;

		.segmented {
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			padding: 3px;
			border-radius: 999px;
			background: hsla(var(--system-color-dark-hsl), 0.1);
		}

		button {
			padding: 0.28rem 0;
			border-radius: 999px;
			font-size: 0.75rem;
			font-weight: 500;
			text-transform: capitalize;
			color: var(--system-color-dark);
			transition:
				background-color 250ms var(--ease-out),
				box-shadow 250ms var(--ease-out);

			&.on {
				background: hsla(var(--system-color-light-hsl), 0.85);
				box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
			}
		}
	}

	.notch-tile {
		display: flex;
		gap: 0.5rem;
		align-items: center;

		padding: 0 0.6rem;

		width: 100%;
		height: 100%;
	}
</style>
