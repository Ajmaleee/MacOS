<script module>
	const baseWidth = 57.6;
	const distanceLimit = baseWidth * 6;
	const beyond_the_distance_limit = distanceLimit + 1;
	const distanceInput = [
		-distanceLimit,
		-distanceLimit / 1.25,
		-distanceLimit / 2,
		0,
		distanceLimit / 2,
		distanceLimit / 1.25,
		distanceLimit,
	];
	const widthOutput = [
		baseWidth,
		baseWidth * 1.1,
		baseWidth * 1.414,
		baseWidth * 2,
		baseWidth * 1.414,
		baseWidth * 1.1,
		baseWidth,
	];
</script>

<script lang="ts">
	import { interpolate } from 'popmotion';
	import { onDestroy, untrack } from 'svelte';
	import { sineInOut } from 'svelte/easing';
	import { spring, tweened } from 'svelte/motion';
	import { elevation } from '🍎/actions';
	import { apps_config } from '🍎/configs/apps/apps-config.ts';
	import { apps, type AppID } from '🍎/state/apps.svelte.ts';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const {
		mouse_x,
		app_id,
		needs_update = false,
	}: {
		mouse_x: number | null;
		app_id: AppID;
		needs_update?: boolean;
	} = $props();

	let image_el = $state<HTMLImageElement>();

	let distance = $state(beyond_the_distance_limit);

	const width_px = spring(baseWidth, {
		damping: 0.5,
		stiffness: 0.15,
	});

	const get_width_from_distance = interpolate(distanceInput, widthOutput);

	$effect(() => {
		distance;
		untrack(() => ($width_px = get_width_from_distance(distance)));
	});

	let raf: number;
	function animate() {
		if (image_el && mouse_x !== null) {
			const rect = image_el.getBoundingClientRect();
			const img_center_x = rect.left + rect.width / 2;
			const distance_delta = mouse_x - img_center_x;
			distance = distance_delta;
			return;
		}

		distance = beyond_the_distance_limit;
	}

	$effect(() => {
		mouse_x;
		if (preferences.reduced_motion || apps.is_being_dragged) return;

		raf = requestAnimationFrame(animate);
	});

	const {
		title,
		should_open_window: shouldOpenWindow,
		external_action: externalAction,
	} = $derived(apps_config[app_id]);

	const appOpenIconBounceTransform = tweened(0, {
		duration: 400,
		easing: sineInOut,
	});

	async function bounceEffect() {
		await appOpenIconBounceTransform.set(-40);
		appOpenIconBounceTransform.set(0);
	}

	async function openApp(e: MouseEvent) {
		if (!shouldOpenWindow) return externalAction?.(e);

		const isAppAlreadyOpen = apps.open[app_id];

		apps.open[app_id] = true;
		apps.active = app_id;

		if (isAppAlreadyOpen) return;

		bounceEffect();
	}

	onDestroy(() => {
		cancelAnimationFrame(raf);
	});

	const is_app_store = $derived(app_id === 'appstore');
	const show_pwa_badge = $derived(is_app_store && needs_update);

	$effect(() => {
		if (show_pwa_badge) bounceEffect();
	});
</script>

<button
	onclick={openApp}
	aria-label="Launch {title} app"
	class="dock-item glass-button glass-interactive spring-momentum {app_id}"
	style="--corner-radius: 10px;"
>
	<p
		class="tooltip glass-popover glass-specular"
		class:tooltip-enabled={!apps.is_being_dragged}
		class:dark={preferences.theme.scheme === 'dark'}
		style:top={preferences.reduced_motion ? '-50px' : '-35%'}
		style:transform="translate(0, {$appOpenIconBounceTransform}px)"
		use:elevation={'dock-tooltip'}
	>
		{title}
	</p>

	<span style:transform="translate(0, {$appOpenIconBounceTransform}px)">
		<img
			bind:this={image_el}
			src="/app-icons/{app_id}/256.webp"
			alt="{title} app"
			style:width="{$width_px / 16}rem"
			draggable="false"
		/>
	</span>

	<div class="dot glass-specular" style:--opacity={+apps.open[app_id]}></div>

	{#if show_pwa_badge}
		<div class="pwa-badge glass-button spring-bouncy" style:transform="scale({$width_px / baseWidth})">1</div>
	{/if}
</button>

<style>
	img {
		will-change: width;
	}

	button {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		position: relative;

		border-radius: 0.5rem;
		min-width: 3.6rem;

		&:hover,
		&:focus-visible {
			.tooltip.tooltip-enabled {
				display: block;
			}
		}

		& > span {
			display: flex;
			justify-content: center;
			align-items: center;
			padding-bottom: 0.25rem;
		}
	}

	.tooltip {
		white-space: nowrap;

		position: absolute;
		bottom: 100%;
		left: 50%;
		transform: translateX(-50%);

		padding: 0.5rem 0.75rem;
		border-radius: 0.5rem;

		color: var(--system-color-light-contrast);
		font-family: var(--system-font-family);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.3px;

		display: none;

		&.dark {
			background: var(--glass-popover-bg);
			backdrop-filter: blur(var(--glass-popover-blur)) saturate(var(--glass-popover-saturation));
			border: 1px solid var(--glass-popover-border);
			box-shadow: var(--glass-thin-shadow);
		}
	}

	.dot {
		height: 5px;
		width: 5px;

		margin: 0 0 0.25rem 0;

		border-radius: 50%;

		background: linear-gradient(
			180deg,
			var(--system-color-primary) 0%,
			color-mix(in srgb, var(--system-color-primary) 70%, black) 100%
		);

		box-shadow:
			0 0 8px var(--system-color-primary),
			0 0 16px var(--system-color-primary);

		opacity: var(--opacity);
		transition: opacity var(--motion-duration-fast) var(--motion-easing-decelerate);
	}

	.pwa-badge {
		position: absolute;
		top: 1px;
		right: -1px;

		border-radius: 50%;

		pointer-events: none;
		vertical-align: middle;

		width: 1.5rem;
		height: 1.5rem;

		margin: 0;
		padding: 0;

		text-align: center;
		color: white;

		font-size: 0.75rem;
		line-height: 1.5;
		font-weight: 600;

		background: linear-gradient(
			135deg,
			#f83a3a 0%,
			#c62828 100%
		);

		box-shadow:
			0 2px 8px rgba(248, 58, 58, 0.4),
			inset 0 1px 0 rgba(255, 255, 255, 0.2);
	}
</style>