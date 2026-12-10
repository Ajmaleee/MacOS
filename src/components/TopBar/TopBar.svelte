<script lang="ts">
	import { fade_out } from '🍎/helpers/fade';
	import { should_show_notch } from '🍎/state/menubar.svelte.ts';

	import { sineIn } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	import ActionCenterToggle from './ActionCenterToggle.svelte';
	import MenuBar from './MenuBar.svelte';
	import TopBarTime from './TopBarTime.svelte';
</script>

<header class="glass-navbar glass-refract glass-chromatic glass-specular spring-critical" style="--corner-radius: 16px;">
	<MenuBar />

	<span style:flex="1 1 auto"></span>

	{#if should_show_notch.value}
		<div class="notch glass-ultra-thin glass-liquid-edge" in:fade={{ duration: 150, easing: sineIn }} out:fade_out>
			<span> <img src="/emojis/wink.png" alt="Wink emoji" class="emoji" /> </span>
		</div>
	{/if}

	<ActionCenterToggle />

	<button class="glass-button glass-interactive spring-momentum" style="--corner-radius: 8px;">
		<TopBarTime />
	</button>
</header>

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;

		position: relative;

		width: 100%;
		height: 1.8rem;

		padding: 0 0.75rem;

		color: var(--system-color-light-contrast);
		fill: var(--system-color-light-contrast);

		gap: 0.5rem;
	}

	header button {
		font-weight: 500;
		font-size: 0.8rem;
		font-family: var(--system-font-family);

		letter-spacing: 0.3px;

		height: 100%;
		padding: 0 0.75rem;

		text-shadow: 0 0 1px hsla(0, 0%, 0%, 0.1);
	}

	.notch {
		--width: 140px;

		display: grid;
		place-items: center;

		position: absolute;
		top: 0;
		left: 50%;

		width: var(--width);
		height: 95%;

		border-radius: 0 0 0.75rem 0.75rem;
		transform: translateX(-50%);

		& > span {
			opacity: 0;

			transition: opacity 0.2s ease-in-out;
		}

		&:hover {
			& > span {
				opacity: 1;
			}
		}

		/* // for outward curves */
		&::before,
		&::after {
			content: '';
			position: absolute;
			top: 0;
			height: 16px;
			width: 16px;
			border-radius: 50%;
		}
		&::before {
			left: -16px;
			box-shadow: 8px -8px var(--glass-ultra-thin-bg);
		}
		&::after {
			right: -16px;
			box-shadow: -8px -8px var(--glass-ultra-thin-bg);
		}
	}

	.emoji {
		height: 1.5em;
		width: 1.5em;

		vertical-align: middle;
	}
</style>