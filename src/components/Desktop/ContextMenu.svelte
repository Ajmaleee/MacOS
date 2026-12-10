<script lang="ts">
	import { elevation } from '🍎/actions';
	import { context_menu_config } from '🍎/configs/menu/context.menu.config.ts';
	import { fade_out } from '🍎/helpers/fade.ts';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const { target_element }: { target_element: HTMLElement } = $props();

	let x_pos = $state(0);
	let y_pos = $state(0);
	let is_menu_visible = $state(false);

	function handle_context_menu(e: MouseEvent) {
		if (!target_element?.contains(e.target as HTMLElement)) return (is_menu_visible = false);

		let x = e.pageX;
		let y = e.pageY;

		// Open to other side if rest of space is too small
		if (window.innerWidth - x < 250) x -= 250;
		if (window.innerHeight - y < 300) y -= 250;

		x_pos = x;
		y_pos = y;

		is_menu_visible = true;
	}

	function hideMenu() {
		is_menu_visible = false;
	}
</script>

<svelte:body
	oncontextmenu={(e) => {
		e.preventDefault();
		handle_context_menu(e);
	}}
	onclick={hideMenu}
/>

{#if is_menu_visible}
	<div
		class="container glass-popover glass-refract glass-chromatic glass-specular spring-critical"
		class:dark={preferences.theme.scheme === 'dark'}
		style:transform="translate({x_pos}px, {y_pos}px)"
		out:fade_out
		use:elevation={'context-menu'}
		style="--corner-radius: 12px;"
	>
		{#each Object.values(context_menu_config.default) as contents}
			<button class="menu-item glass-button glass-interactive spring-momentum" style="--corner-radius: 8px;">
				{contents.title}
			</button>

			{#if contents.breakAfter}
				<div class="divider"></div>
			{/if}
		{/each}
	</div>
{/if}

<style>
	.container {
		display: block;

		min-width: 16rem;

		padding: 0.5rem;

		position: fixed;
		top: 0;
		left: 0;

		-webkit-font-smoothing: antialiased;
		user-select: none;

		border-radius: 0.5rem;

		z-index: 1000;
	}

	.menu-item {
		--alpha: 1;

		display: flex;
		align-items: center;
		justify-content: flex-start;

		width: 100%;

		padding: 0.5rem 0.75rem;
		margin: 0.125rem 0.25rem;

		letter-spacing: 0.3px;
		font-weight: 400;
		font-size: 0.875rem;
		font-family: var(--system-font-family);

		border-radius: 0.5rem;

		backface-visibility: hidden;
		transition:
			background-color var(--motion-duration-fast) var(--motion-easing-decelerate),
			color var(--motion-duration-fast) var(--motion-easing-decelerate);

		color: var(--glass-text-primary);

		&:hover,
		&:focus-visible {
			background: var(--system-color-primary);
			color: var(--system-color-primary-contrast);
		}
	}

	.divider {
		width: 100%;
		height: 0.5px;

		background: linear-gradient(
			90deg,
			transparent 0%,
			rgba(255, 255, 255, 0.3) 50%,
			transparent 100%
		);

		margin: 0.25rem 0;
	}
</style>