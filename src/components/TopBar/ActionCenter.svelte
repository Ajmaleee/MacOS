<script lang="ts">
	import { onMount } from 'svelte';

	import CheckedIcon from '~icons/ic/outline-check';
	import Wifi from '~icons/ph/wifi-high-fill';
	import Bluetooth from '~icons/ph/bluetooth-fill';
	import Airdrop from '~icons/ph/broadcast-fill';
	import Moon from '~icons/ph/moon-fill';
	import Half from '~icons/ph/circle-half-fill';
	import Sparkle from '~icons/ph/sparkle-fill';
	import Sun from '~icons/ph/sun-fill';
	import Speaker from '~icons/ph/speaker-high-fill';
	import { system_ui } from '🍎/state/system-ui.svelte';
	import { is_desktop } from '🍎/fs/fs';
	import { download_desktop } from '🍎/helpers/menu-actions';

	import { glass, glass_tabs } from '🍎/glass/glass';
	import { colors } from '🍎/configs/theme/colors.config';
	import { wallpapers_config } from '🍎/configs/wallpapers/wallpaper.config';
	import { apps } from '🍎/state/apps.svelte.ts';
	import { should_show_notch } from '🍎/state/menubar.svelte';
	import { preferences } from '🍎/state/preferences.svelte.ts';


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
	class="cc glass-dense"
	class:dark={preferences.theme.scheme === 'dark'}
	tabindex={-1}
	bind:this={containerEl}
	use:glass={{ material: 'frosted', radius: 32, interactive: false }}
>
	<!-- connectivity -->
	<div class="tile connect" style="--i:0">
		{#each [['Wi-Fi', 'wifi', Wifi, 'Home'], ['Bluetooth', 'bluetooth', Bluetooth, 'On'], ['AirDrop', 'airdrop', Airdrop, 'Contacts Only']] as [label, key, Icon, sub]}
			<button class="row" onclick={() => ((system_ui as any)[key] = !(system_ui as any)[key])}>
				<span class="orb" class:on={(system_ui as any)[key]}><Icon /></span>
				<span class="txt"
					><b>{label}</b><small>{(system_ui as any)[key] ? sub : 'Off'}</small></span
				>
			</button>
		{/each}
	</div>

	<!-- focus + squares -->
	<button class="tile focus" style="--i:1" onclick={() => (system_ui.focus = !system_ui.focus)}>
		<span class="orb" class:on={system_ui.focus}><Moon /></span>
		<span class="txt"><b>Focus</b><small>{system_ui.focus ? 'Do Not Disturb' : 'Off'}</small></span>
	</button>
	<div class="pair">
	<button class="tile sq" style="--i:2" onclick={toggleTheme} aria-label="Dark mode">
		<span class="orb" class:on={preferences.theme.scheme === 'dark'}><Half /></span>
		<small>Dark Mode</small>
	</button>
	<button class="tile sq" style="--i:3" onclick={toggleMotionPreference} aria-label="Animations">
		<span class="orb" class:on={!preferences.reduced_motion}><Sparkle /></span>
		<small>Animations</small>
	</button>
	</div>

	<!-- sliders -->
	<div class="tile slider" style="--i:4">
		<b>Display</b>
		<label style="--v:{system_ui.brightness}%">
			<input type="range" min="30" max="100" bind:value={system_ui.brightness} />
			<span class="knob"><Sun /></span>
		</label>
	</div>
	<div class="tile slider" style="--i:5">
		<b>Sound</b>
		<label style="--v:{system_ui.volume}%">
			<input type="range" min="0" max="100" bind:value={system_ui.volume} />
			<span class="knob"><Speaker /></span>
		</label>
	</div>

	<!-- liquid glass -->
	<div class="tile wide" style="--i:6">
		<b>Liquid Glass</b>
		<div
			class="segmented"
			use:glass_tabs={{ value: preferences.glass_look ?? 'regular', onChange: (v) => (preferences.glass_look = v as any) }}
		>
			{#each ['clear', 'regular', 'tinted'] as look}
				<button
					data-value={look}
					class:on={(preferences.glass_look ?? 'regular') === look}
					onclick={() => (preferences.glass_look = look as any)}>{look}</button
				>
			{/each}
		</div>
	</div>

	<div class="tile wide" style="--i:7">
		<b>Accent</b>
		<div class="palette">
			{#each Object.keys(colors) as colorID}
				{@const { hsl } = colors[colorID][preferences.theme.scheme]}
				<button
					style:--c="hsl({hsl})"
					aria-label={colorID}
					onclick={() => (preferences.theme.primaryColor = colorID)}
				>
					{#if preferences.theme.primaryColor === colorID}<CheckedIcon />{/if}
				</button>
			{/each}
		</div>
	</div>

	{#if !is_desktop}
		<button class="tile wide dl" style="--i:8" onclick={download_desktop}>
			<span class="orb on">⬇</span>
			<span class="txt"><b>Get Tahoe for Desktop</b><small>Real files, any website, full screen</small></span>
		</button>
	{/if}
	<button class="tile wide wp" style="--i:8" onclick={openWallpapersApp}>
		<img src={wallpapers_config[preferences.wallpaper.id].thumbnail} alt="" />
		<span class="txt"
			><b>{wallpapers_config[preferences.wallpaper.id].name}</b><small
				>{wallpapers_config[preferences.wallpaper.id].type} wallpaper</small
			></span
		>
	</button>
	<button class="tile wide notch" style="--i:9" onclick={toggleNotch}>
		<span class="orb" class:on={should_show_notch.value}><Sparkle /></span>
		<span class="txt"><b>Notch</b><small>{should_show_notch.value ? 'Shown' : 'Hidden'}</small></span>
	</button>
</section>

<style>
	.cc {
		width: 22.5rem;
		padding: 0.7rem;
		border-radius: 2rem;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
		color: var(--system-color-dark);
		font-family: var(--system-font-family);
		transform-origin: top right;
		animation: cc-in 520ms var(--ease-spring) both;
	}

	@keyframes cc-in {
		from { opacity: 0; scale: 0.88; filter: blur(8px); }
	}
	@keyframes tile-in {
		from { opacity: 0; translate: 0 -10px; scale: 0.94; }
	}

	.tile {
		min-width: 0;
		padding: 0.6rem;
		border-radius: 1.5rem;
		text-align: left;
		background: hsla(var(--system-color-light-hsl), 0.34);
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), 0 1px 3px rgb(0 0 0 / 0.1);
		animation: tile-in 480ms var(--ease-spring) both;
		animation-delay: calc(var(--i) * 36ms + 80ms);
		transition: transform 380ms var(--ease-bounce);
	}
	button.tile:active { transform: scale(0.95); }

	.connect { grid-row: span 2; display: grid; align-content: space-around; gap: 0.3rem; }
	.focus { grid-column: 2; display: flex; align-items: center; gap: 0.55rem; }
	.sq { display: grid; justify-items: center; gap: 0.25rem; padding: 0.7rem 0.3rem; }
	.pair { grid-column: 2; display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
	.slider, .wide { grid-column: span 2; }
	.slider { display: grid; gap: 0.35rem; padding: 0.55rem 0.7rem 0.7rem; }
	.wide { display: grid; gap: 0.5rem; }
	.dl, .wp, .notch { display: flex; align-items: center; gap: 0.6rem; }
	.wp img { width: 3rem; height: 2rem; border-radius: 0.6rem; object-fit: cover; }

	.row { display: flex; align-items: center; gap: 0.55rem; width: 100%; padding: 0.15rem; border-radius: 1rem; }
	.txt { display: grid; line-height: 1.2; min-width: 0; }
	b { font-weight: 600; font-size: 0.8rem; }
	small { font-size: 0.7rem; opacity: 0.65; }

	.orb {
		width: 2.1rem; height: 2.1rem; flex: none;
		display: grid; place-items: center; border-radius: 50%;
		font-size: 1.1rem;
		background: hsla(var(--system-color-dark-hsl), 0.14);
		transition: background-color 300ms var(--ease-out), color 300ms, transform 420ms var(--ease-bounce);
	}
	.orb.on {
		background: hsl(var(--system-color-primary-hsl, 211 100% 50%));
		color: white;
		box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.5), 0 2px 8px hsla(var(--system-color-primary-hsl, 211 100% 50%) / 0.5);
	}
	button:active .orb { transform: scale(0.88); }

	/* slider: a pill with a glass knob that carries the icon */
	label { position: relative; display: block; height: 1.7rem; }
	input[type='range'] {
		-webkit-appearance: none; appearance: none;
		width: 100%; height: 100%; margin: 0; border-radius: 999px; cursor: pointer;
		background: linear-gradient(90deg, rgb(255 255 255 / 0.92) var(--v), hsla(var(--system-color-dark-hsl), 0.14) var(--v));
	}
	input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; width: 1.7rem; height: 1.7rem; opacity: 0; }
	.knob {
		position: absolute; top: 0; left: calc((100% - 1.7rem) * var(--v-n, 0.5));
		left: clamp(0rem, calc(var(--v) - 1.7rem), calc(100% - 1.7rem));
		width: 1.7rem; height: 1.7rem; display: grid; place-items: center;
		color: #444; font-size: 0.95rem; pointer-events: none;
	}

	.segmented { display: grid; grid-template-columns: repeat(3, 1fr); padding: 3px; border-radius: 999px; background: hsla(var(--system-color-dark-hsl), 0.12); }
	.segmented button { padding: 0.3rem 0; border-radius: 999px; font-size: 0.75rem; font-weight: 500; text-transform: capitalize; color: inherit; transition: background-color 250ms var(--ease-out), box-shadow 250ms; }
	.segmented[data-lens] button.on { background: transparent; box-shadow: none; }
	.segmented button.on { background: hsla(var(--system-color-light-hsl), 0.9); box-shadow: 0 1px 4px rgb(0 0 0 / 0.25); }

	.palette { display: flex; justify-content: space-between; }
	.palette button {
		width: 1.55rem; height: 1.55rem; border-radius: 50%; background: var(--c); color: white;
		display: grid; place-items: center; font-size: 0.9rem;
		box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.5);
		transition: transform 380ms var(--ease-bounce);
	}
	.palette button:hover { transform: scale(1.18); }

	@media (prefers-reduced-motion: reduce) { .cc, .tile { animation: none; } }
</style>
