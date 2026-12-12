<script lang="ts">
	import {
		bounds,
		BoundsFrom,
		Compartment,
		ControlFrom,
		controls,
		disabled,
		draggable,
		events,
		position,
	} from '@neodrag/svelte';
	import { onMount, untrack } from 'svelte';
	import { backOut, cubicIn } from 'svelte/easing';
	import { elevation } from '🍎/actions';
	import { apps_config } from '🍎/configs/apps/apps-config.ts';
	import { rand_int } from '🍎/helpers/random.ts';
	import { sleep } from '🍎/helpers/sleep';
	import { apps, type AppID } from '🍎/state/apps.svelte.ts';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	import AppNexus from '../../apps/AppNexus.svelte';
	import TrafficLights from './TrafficLights.svelte';

	const { app_id }: { app_id: AppID } = $props();

	let dragging_enabled = $state(true);

	let is_maximized = $state(false);
	let minimized_transform = $state<string>();

	let windowEl = $state<HTMLElement>();

	const { height, width } = $derived(apps_config[app_id]);

	const remModifier = $derived(+height * 1.2 >= window.innerHeight ? 24 : 16);

	const randX = rand_int(-600, 600);
	const randY = rand_int(-100, 100);

	let defaultPosition = {
		x: (document.body.clientWidth / 2 + randX) / 2,
		y: (100 + randY) / 2,
	};

	const disabledComp = Compartment.of(() => disabled(!dragging_enabled));

	$effect(() => {
		apps.active_z_index;

		if (apps.active === app_id) {
			untrack(() => (apps.z_indices[app_id] = apps.active_z_index));
		}
	});

	function focusApp() {
		apps.active = app_id;
	}

	const animate = (keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
		if (preferences.reduced_motion || !windowEl) return Promise.resolve();
		return windowEl.animate(keyframes, { fill: 'both', ...options }).finished.catch(() => {});
	};

	/** Windows bloom in: slight overshoot, blur resolving to sharp. */
	onMount(() => {
		animate(
			[
				{ opacity: 0, scale: 0.86, filter: 'blur(10px)' },
				{ opacity: 1, scale: 1, filter: 'blur(0px)' },
			],
			{ duration: 560, easing: getComputedStyle(document.documentElement).getPropertyValue('--ease-spring').trim() || 'ease-out' },
		)?.then(() => windowEl?.getAnimations().forEach((a) => a.cancel()));
	});

	/** Where the genie should pour into: the app's Dock icon. */
	function genie_keyframes(): Keyframe[] {
		const r = windowEl!.getBoundingClientRect();
		const icon = document.querySelector(`.dock-open-app-button.${app_id} img`)?.getBoundingClientRect();
		const tx = (icon ? icon.left + icon.width / 2 : innerWidth / 2) - r.left;
		const ty = (icon ? icon.top + icon.height / 2 : innerHeight) - r.top;
		const origin = `${tx}px ${ty}px`;
		// The bottom edge is sucked in first, the top follows: a funnel, then a thin stream into the icon
		return [
			{ transformOrigin: origin, scale: '1 1', clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', opacity: 1, offset: 0 },
			{ transformOrigin: origin, scale: '0.82 0.7', clipPath: 'polygon(0 0,100% 0,64% 100%,36% 100%)', opacity: 1, offset: 0.4 },
			{ transformOrigin: origin, scale: '0.3 0.22', clipPath: 'polygon(30% 0,70% 0,56% 100%,44% 100%)', opacity: 0.9, offset: 0.78 },
			{ transformOrigin: origin, scale: '0.04 0.03', clipPath: 'polygon(40% 0,60% 0,51% 100%,49% 100%)', opacity: 0, offset: 1 },
		];
	}

	let was_minimized = false;

	$effect(() => {
		const minimized = !!apps.minimized[app_id];
		if (!windowEl || minimized === was_minimized) return;
		was_minimized = minimized;

		untrack(async () => {
			const el = windowEl!;
			if (minimized) {
				el.getAnimations().forEach((a) => a.cancel());
				el.style.pointerEvents = 'none';
				apps.fullscreen[app_id] = false;
				if (apps.active === app_id) apps.active = 'finder';
				await animate(genie_keyframes(), { duration: 720, easing: 'cubic-bezier(.55,.05,.7,.4)' });
				el.style.visibility = 'hidden';
			} else {
				el.style.visibility = '';
				el.style.pointerEvents = '';
				apps.fullscreen[app_id] = is_maximized;
				apps.active = app_id;
				el.getAnimations().forEach((a) => a.cancel());
				await animate(genie_keyframes().reverse().map((k, i, all) => ({ ...k, offset: 1 - (k.offset as number) })), {
					duration: 620,
					easing: 'cubic-bezier(.2,.7,.2,1)',
				});
				el.getAnimations().forEach((a) => a.cancel());
			}
		});
	});

	async function maximizeApp() {
		if (!preferences.reduced_motion) {
			windowEl.style.transition = 'height 0.3s ease, width 0.3s ease, transform 0.3s ease';
		}

		if (!is_maximized) {
			dragging_enabled = false;

			minimized_transform = windowEl.style.transform;
			windowEl.style.transform = `translate(0px, 0px)`;

			windowEl.style.width = `100%`;
			// windowEl.style.height = 'calc(100vh - 1.7rem - 5.25rem)';
			windowEl.style.height = 'calc(100vh - 1.7rem)';
		} else {
			dragging_enabled = true;
			windowEl.style.transform = minimized_transform;

			windowEl.style.width = `${+width / remModifier}rem`;
			windowEl.style.height = `${+height / remModifier}rem`;
		}

		is_maximized = !is_maximized;

		apps.fullscreen[app_id] = is_maximized;

		await sleep(300);

		if (!preferences.reduced_motion) windowEl.style.transition = '';
	}

	let closing = false;

	async function closeApp() {
		if (closing) return;
		closing = true;
		windowEl!.style.pointerEvents = 'none';
		await animate(
			[
				{ opacity: 1, scale: 1, filter: 'blur(0px)' },
				{ opacity: 0, scale: 0.9, filter: 'blur(8px)' },
			],
			{ duration: 280, easing: 'cubic-bezier(.4,0,1,1)' },
		);
		apps.fullscreen[app_id] = false;
		apps.minimized[app_id] = false;
		if (apps.active === app_id) apps.active = 'finder';
		apps.open[app_id] = false;
	}

	function minimizeApp() {
		apps.minimized[app_id] = true;
	}

	function onAppDragStart() {
		focusApp();
		apps.is_being_dragged = true;
	}

	function onAppDragEnd() {
		apps.is_being_dragged = false;
	}

	function tile(side: 'left' | 'right') {
		if (is_maximized) maximizeApp();
		const w = document.body.clientWidth / 2;
		windowEl!.style.transition = 'all 0.45s var(--ease-spring)';
		windowEl!.style.width = `${w / 16}rem`;
		windowEl!.style.height = 'calc(100vh - 1.7rem)';
		windowEl!.style.transform = `translate(${side === 'left' ? 0 : w}px, 0px)`;
		setTimeout(() => (windowEl!.style.transition = ''), 480);
	}

	onMount(() => {
		windowEl?.focus();
		const on_cmd = (e: Event) => {
			const { id, action } = (e as CustomEvent).detail;
			if (id !== app_id) return;
			if (action === 'close') closeApp();
			else if (action === 'minimize') minimizeApp();
			else if (action === 'zoom') maximizeApp();
			else if (action === 'tile-left') tile('left');
			else if (action === 'tile-right') tile('right');
		};
		addEventListener('app-window', on_cmd);
		return () => removeEventListener('app-window', on_cmd);
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
	role="application"
	class="container glass-rim"
	class:dark={preferences.theme.scheme === 'dark'}
	class:active={apps.active === app_id}
	style:width="{+width / remModifier}rem"
	style:height="{+height / remModifier}rem"
	style:z-index={apps.z_indices[app_id]}
	tabindex="-1"
	bind:this={windowEl}
	{@attach draggable(() => [
		controls({ allow: ControlFrom.selector('.app-window-drag-handle') }),
		bounds(BoundsFrom.viewport({ bottom: -6000, top: 27.2, left: -6000, right: -6000 })),
		disabledComp,
		position({ default: defaultPosition }),
		events({ onDragStart: onAppDragStart, onDragEnd: onAppDragEnd }),
	])}
	onclick={focusApp}
	onkeydown={() => {}}
>
	<div class="tl-container {app_id}" use:elevation={'window-traffic-lights'}>
		<TrafficLights {app_id} on_maximize_click={maximizeApp} on_close_app={closeApp} on_minimize_click={minimizeApp} />
	</div>

	<AppNexus {app_id} is_being_dragged={apps.is_being_dragged} />
</section>

<style>
	.container {
		--elevated-shadow: 0px 8.5px 10px rgba(0, 0, 0, 0.115), 0px 68px 80px rgba(0, 0, 0, 0.23);

		width: 100%;
		height: 100%;

		display: grid;
		grid-template-rows: 1fr;

		position: absolute;

		will-change: width, height;
		overflow: hidden;

		/* Tahoe windows are rounder, concentric with the traffic lights */
		border-radius: 1.65rem;
		box-shadow: var(--elevated-shadow);
		transition: box-shadow 450ms var(--ease-out);

		cursor: var(--system-cursor-default), auto;

		&.active {
			/* // --elevated-shadow: 0px 6.7px 12px rgba(0, 0, 0, 0.218), 0px 22.3px 40.2px rgba(0, 0, 0, 0.322),
      //   0px 100px 180px rgba(0, 0, 0, 0.54); */
			--elevated-shadow: 0px 8.5px 10px rgba(0, 0, 0, 0.28), 0px 68px 80px rgba(0, 0, 0, 0.56);
		}

		&.dark {
			& > :global(section),
			& > :global(div) {
				border-radius: inherit;
				box-shadow:
					inset 0 0 0 0.9px hsla(var(--system-color-dark-hsl), 0.3),
					0 0 0 1px hsla(var(--system-color-light-hsl), 0.5),
					var(--elevated-shadow);
			}
		}
	}

	.tl-container {
		position: absolute;
		top: 1.15rem;
		left: 1.3rem;

		/* // Necessary, as `.container` tries to apply shadow on it */
		box-shadow: none !important;
	}
</style>
