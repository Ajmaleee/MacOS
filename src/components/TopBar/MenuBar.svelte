<script lang="ts">
	import AppleIcon from '~icons/mdi/apple';
	import { click_outside, elevation, focus_outside } from '🍎/actions';
	import { menubar_state } from '🍎/state/menubar.svelte';
	import Menu from './Menu.svelte';
</script>

<div
	class="menubar-container glass-bar glass-refract glass-specular"
	use:click_outside={() => (menubar_state.active = '')}
	use:focus_outside={() => (menubar_state.active = '')}
	style="--corner-radius: 8px;"
>
	{#each Object.entries(menubar_state.menus) as [menuID, menuConfig]}
		<div>
			<div style:height="100%">
				<button
					class="menu-button glass-button glass-interactive spring-momentum"
					class:default-menu={menuID === 'default'}
					class:apple-icon-button={menuID === 'apple'}
					style:--scale={menubar_state.active === menuID ? 1 : 0}
					onclick={() => (menubar_state.active = menuID)}
					onmouseover={() => menubar_state.active && (menubar_state.active = menuID)}
					onfocus={() => (menubar_state.active = menuID)}
					style="--corner-radius: 6px;"
				>
					{#if menuID === 'apple'}
						<AppleIcon />
					{:else}
						{menuConfig.title}
					{/if}
				</button>
			</div>

			<div
				class="menu-parent glass-popover glass-specular"
				style:visibility={menubar_state.active === menuID ? 'visible' : 'hidden'}
				use:elevation={'menubar-menu-parent'}
			>
				<Menu menu={menuConfig.menu} />
			</div>
		</div>
	{/each}
</div>

<style>
	.menubar-container {
		height: 100%;

		display: flex;
		position: relative;
		gap: 0.125rem;
		padding: 0 0.25rem;
	}

	.menu-parent {
		position: absolute;
		margin-top: 2px;
		z-index: 100;
	}

	.menu-button {
		font-weight: 500;
		font-size: 0.85rem;

		border-radius: 0.375rem;

		position: relative;
		z-index: 1;

		padding: 0 0.625rem;

		height: 100%;
		min-width: 2.5rem;

		display: flex;
		align-items: center;
		justify-content: center;

		color: var(--system-color-light-contrast);
		text-shadow: 0 0 1px hsla(0, 0%, 0%, 0.15);

		&.default-menu {
			font-weight: 600 !important;
			margin: 0 0.25rem;
		}

		&.apple-icon-button {
			margin: 0 0 0 0.25rem;
			padding: 0 0.75rem;

			:global(svg) {
				font-size: 1rem;
			}
		}

		&:focus-visible {
			outline: none;
			box-shadow:
				0 0 0 2px rgba(10, 132, 255, 0.4),
				0 0 0 4px rgba(255, 255, 255, 0.1);
		}
	}
</style>