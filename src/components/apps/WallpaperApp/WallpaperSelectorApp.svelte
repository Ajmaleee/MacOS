<script lang="ts">
	import { wallpapers_config, type WallpaperID } from '🍎/configs/wallpapers/wallpaper.config.ts';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const dynamic_wallpapers = Object.entries(wallpapers_config).filter(
		([, { type }]) => type === 'dynamic',
	);

	const standalone_wallpapers = Object.entries(wallpapers_config).filter(
		([, { type }]) => type === 'standalone',
	);

	const current_wallpaper_thumb = $derived(`url(${preferences.wallpaper.image})`);

	function change_wallpaper(wallpaperName: WallpaperID) {
		preferences.wallpaper.id = wallpaperName;
	}

	function preload(url: string) {
		const link = document.createElement('link');
		link.rel = 'prefetch';

		link.href = url;
		link.as = 'image';

		document.head.appendChild(link);
	}
</script>

<section class="container glass-regular glass-refract glass-chromatic glass-specular" style="--corner-radius: 0 0 12px 12px;">
	<header class="titlebar app-window-drag-handle glass-window-titlebar glass-specular" style="--corner-radius: 12px 12px 0 0;">
		<span class="glass-text-primary">Wallpapers</span>
	</header>

	<section class="main-area glass-regular glass-refract" style="--corner-radius: 0 0 12px 12px;">
		<section class="selected-wallpaper-section glass-card spring-critical" style="--corner-radius: 16px;">
			<div class="image glass-caustic glass-interactive spring-momentum" style:background-image={current_wallpaper_thumb} style="--corner-radius: 12px;"></div>

			<div class="info">
				<h2 class="glass-text-primary">{wallpapers_config[preferences.wallpaper.id].name}</h2>
				<p class="wallpaper-type glass-text-secondary">
					{wallpapers_config[preferences.wallpaper.id].type} wallpaper
				</p>

				<br /> <br />

				{#if wallpapers_config[preferences.wallpaper.id].type !== 'standalone'}
					<label class="glass-button glass-interactive spring-momentum" style="--corner-radius: 8px;">
						<input type="checkbox" bind:checked={preferences.wallpaper.canControlTheme} class="glass-input" />
						Change dark/light mode as wallpapers change
					</label>
				{/if}
			</div>
		</section>

		<br /><br /><br /><br />

		<section class="dynamic-wallpapers">
			<h2 class="glass-text-primary">Dynamic Wallpapers</h2>

			<div class="wallpapers">
				{#each dynamic_wallpapers as [id, { thumbnail, name, image }]}
					<div class="wallpaper-button glass-card glass-interactive spring-momentum" style="--corner-radius: 12px;">
						<button class="glass-button glass-interactive spring-momentum" onclick={() => change_wallpaper(id)} onpointerenter={() => preload(image)} style="--corner-radius: 12px;">
							<img class="glass-caustic" src={thumbnail} alt="MacOS {name} Wallpapers, dynamic" style="--corner-radius: 12px;" />
						</button>
						<p class="glass-text-primary">{name}</p>
					</div>
				{/each}
			</div>
		</section>

		<br /><br /><br />

		<section class="standalone-wallpapers">
			<h2 class="glass-text-primary">Standalone Wallpapers</h2>

			<div class="wallpapers">
				{#each standalone_wallpapers as [id, { thumbnail, name, image }]}
					<div class="wallpaper-button glass-card glass-interactive spring-momentum" style="--corner-radius: 12px;">
						<button class="glass-button glass-interactive spring-momentum" onclick={() => change_wallpaper(id)} onpointerenter={() => preload(image)} style="--corner-radius: 12px;">
							<img class="glass-caustic" src={thumbnail} alt="MacOS {name} Wallpapers, dynamic" style="--corner-radius: 12px;" />
						</button>
						<p class="glass-text-primary">{name}</p>
					</div>
				{/each}
			</div>
		</section>
	</section>
</section>

<style>
	h2 {
		line-height: 1.618;
		font-size: 1.618rem;

		margin: 0 0 1rem 0;
	}

	.container {
		border-radius: inherit;

		display: grid;
		grid-template-rows: auto 1fr;

		min-height: auto;
		height: 100% !important;
		max-height: 100%;

		overflow-y: hidden;
	}

	.titlebar {
		display: flex;
		justify-content: center;

		padding: 0.5rem 0.75rem;

		width: 100%;

		border-bottom: solid 1px var(--glass-bar-border);

		span {
			color: var(--glass-text-primary);
			font-weight: 500;
			font-size: 0.9rem;
			letter-spacing: 0.5px;
		}
	}

	.main-area {
		font-size: 1rem;
		color: var(--glass-text-primary);

		height: 100%;
		width: 100%;

		overflow-y: auto;

		display: flex;
		flex-direction: column;
		align-items: center;

		padding: 1.5rem;

		background: var(--glass-regular-bg);
		backdrop-filter: blur(var(--glass-regular-blur)) saturate(var(--glass-regular-saturation));
		border: 1px solid var(--glass-regular-border);
		border-top: none;
		border-radius: 0 0 12px 12px;

		&::-webkit-scrollbar {
			background-color: transparent;
			width: 12px;
		}

		&::-webkit-scrollbar-thumb {
			background: var(--glass-thin-bg);
			backdrop-filter: blur(var(--glass-thin-blur));
			border: 4px solid transparent;
			border-radius: 12px;
			background-clip: content-box;
			transition: all 200ms;
		}

		&::-webkit-scrollbar-thumb:hover {
			background: var(--glass-regular-bg);
		}
	}

	.selected-wallpaper-section {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1.5rem;
		width: 100%;
		max-width: 48rem;

		.image {
			width: 100%;
			height: auto;
			aspect-ratio: 16 / 10;

			will-change: background-image;

			transition: background-image 150ms ease-in;

			background-repeat: no-repeat;
			background-size: cover;
			background-position: center;
		}

		.info {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}

		h2 {
			margin-bottom: 0;
		}

		.wallpaper-type {
			text-transform: capitalize;
		}

		label {
			display: flex;
			align-items: center;
			gap: 0.5rem;
			padding: 0.5rem 0.75rem;
			font-weight: 500;

			input {
				margin-left: 0;
				height: 1.2rem;
				width: 1.2rem;
				accent-color: var(--system-color-primary);
			}
		}
	}

	.dynamic-wallpapers,
	.standalone-wallpapers {
		width: 100%;
		max-width: 48rem;

		.wallpapers {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
			gap: 1rem;
			width: 100%;
		}
	}

	.dynamic-wallpapers .wallpaper-button button {
		aspect-ratio: 16 / 10;
	}

	.standalone-wallpapers .wallpapers {
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)) !important;
	}

	.wallpaper-button {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 10;

		display: flex;
		flex-direction: column;
		gap: 0.5rem;

		padding: 0.5rem;

		background: var(--glass-thin-bg);
		backdrop-filter: blur(var(--glass-thin-blur)) saturate(var(--glass-thin-saturation));
		border: 1px solid var(--glass-thin-border);

		button {
			width: 100%;
			height: auto;
			aspect-ratio: 16 / 10;

			display: flex;
			flex-direction: column;
			gap: 0.5rem;

			padding: 0;

			background: transparent;
			border: none;
		}

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;

			transition: box-shadow 100ms ease-in;
		}

		p {
			width: 100%;
			text-align: center;
			font-size: 0.85rem;
			font-weight: 500;
		}
	}
</style>