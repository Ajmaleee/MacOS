<script lang="ts">
	import { wallpapers_config } from '🍎/configs/wallpapers/wallpaper.config';
	let open = $state<string | null>(null);
	const items = Object.entries(wallpapers_config).map(([k, v]: [string, any]) => ({ k, name: v.name, src: v.thumbnail }));
</script>

<div class="photos">
	<h2 class="app-window-drag-handle">Library</h2>
	<div class="grid">
		{#each items as it, i}
			<button style="--i:{i}" onclick={() => (open = it.k)}><img src={it.src} alt={it.name} loading="lazy" /><span>{it.name}</span></button>
		{/each}
	</div>
	{#if open}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="lb" onclick={() => (open = null)}><img src={items.find((x) => x.k === open)?.src} alt="" /></div>
	{/if}
</div>

<style>
	.photos { position: relative; height: 100%; overflow: auto; padding: 3.4rem 1rem 1rem; border-radius: inherit; background: hsla(var(--system-color-light-hsl), 0.85); backdrop-filter: blur(30px); color: var(--system-color-dark); font-family: var(--system-font-family); }
	h2 { position: absolute; inset: 0 0 auto; padding: 1rem 5.5rem; font-size: 0.95rem; font-weight: 600; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr)); gap: 0.6rem; }
	.grid button { position: relative; aspect-ratio: 4/3; border-radius: 1.2rem; overflow: hidden; animation: pop 520ms var(--ease-spring) both; animation-delay: calc(var(--i) * 30ms); transition: transform 420ms var(--ease-bounce); }
	.grid button:hover { transform: scale(1.04); } .grid button:active { transform: scale(0.96); }
	img { width: 100%; height: 100%; object-fit: cover; } span { position: absolute; left: 0.6rem; bottom: 0.4rem; color: #fff; font-size: 0.75rem; text-shadow: 0 1px 6px #0009; }
	.lb { position: absolute; inset: 0; display: grid; place-items: center; background: #000c; animation: fade 300ms both; } .lb img { max-width: 92%; max-height: 92%; border-radius: 1.4rem; animation: pop 520ms var(--ease-spring) both; object-fit: contain; }
	@keyframes pop { from { opacity: 0; scale: 0.88; } } @keyframes fade { from { opacity: 0; } }
</style>
