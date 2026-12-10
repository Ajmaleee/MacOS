<script lang="ts">
	import { onMount } from 'svelte';
	import { sleep } from '🍎/helpers/sleep';
	import type { AppID } from '🍎/state/apps.svelte.ts';
	import { preferences } from '🍎/state/preferences.svelte.ts';
	import { spring } from '🍎/state/spring.svelte.ts';

	const { app_id }: { app_id: AppID } = $props();

	const motion_val = spring(0, { damping: 0.28, stiffness: 0.1 });

	onMount(async () => {
		await sleep(100);

		motion_val.value = 1;
	});

	const image_transform = $derived(
		!preferences.reduced_motion
			? `rotate(${180 * (motion_val.value + 1)}deg) scale(${motion_val.value}) translateZ(0px)`
			: 'initial',
	);
</script>

<section class="container glass-regular glass-refract glass-chromatic glass-specular" style="--corner-radius: 0 0 12px 12px;">
	<header class="titlebar app-window-drag-handle glass-window-titlebar glass-specular" style="--corner-radius: 12px 12px 0 0;"></header>

	<section class="main-area glass-regular glass-refract glass-liquid-edge" style="--corner-radius: 0 0 12px 12px;">
		<img
			class="glass-caustic glass-interactive spring-bouncy"
			style:transform={image_transform}
			src="/app-icons/{app_id}/256.webp"
			alt="Placeholder App"
			style="--corner-radius: 16px;"
		/>

		<br />

		<h1 class="glass-text-primary" style:display="flex" style:align-items="center" style:gap="0.5rem">
			Nothing here yet <img
				style="height: 1em; width: auto; transform: translateY(0.1em);"
				src="/emojis/wink.png"
				alt="Wink Emoji"
			/>
		</h1>
	</section>
</section>

<style>
	.container {
		border-radius: inherit;
	}

	.titlebar {
		padding: 0.5rem 0.75rem;

		width: 100%;

		position: absolute;
		top: 0;
		left: 0;
	}

	.main-area {
		font-size: 1.618rem;
		color: var(--glass-text-primary);

		height: 100%;
		width: 100%;

		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;

		background: var(--glass-regular-bg);
		backdrop-filter: blur(var(--glass-regular-blur)) saturate(var(--glass-regular-saturation));
		border: 1px solid var(--glass-regular-border);
		border-top: none;
		border-radius: 0 0 12px 12px;

		padding: 2rem;
	}

	img {
		max-width: 8rem;
		aspect-ratio: 1 / 1;

		border-radius: 16px;

		background: var(--glass-thin-bg);
		backdrop-filter: blur(var(--glass-thin-blur)) saturate(var(--glass-thin-saturation));
		border: 1px solid var(--glass-thin-border);
	}
</style>