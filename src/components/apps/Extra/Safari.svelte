<script lang="ts">
	import { is_desktop } from '🍎/fs/fs';
	let { is_being_dragged = false }: { is_being_dragged?: boolean } = $props();
	const tiles = [['Wikipedia', 'https://en.wikipedia.org'], ['MDN', 'https://developer.mozilla.org'], ['Hacker News', 'https://news.ycombinator.com'], ['OpenStreetMap', 'https://www.openstreetmap.org'], ['Internet Archive', 'https://archive.org'], ['DuckDuckGo', 'https://duckduckgo.com']];
	let url = $state('');
	let field = $state('');
	let wv: any;
	let history = $state<string[]>([]);
	const norm = (v: string) => (/^https?:\/\//.test(v) ? v : /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v) ? 'https://' + v : 'https://duckduckgo.com/?q=' + encodeURIComponent(v));
	function go(v: string) { if (!v.trim()) return; url = norm(v.trim()); field = url; if (!is_desktop) history.push(url); }
	function nav(d: 'back' | 'forward' | 'reload') {
		if (is_desktop && wv) return d === 'back' ? wv.goBack() : d === 'forward' ? wv.goForward() : wv.reload();
		if (d === 'back' && history.length > 1) { history.pop(); url = history.at(-1)!; field = url; }
		if (d === 'reload') { const u = url; url = ''; queueMicrotask(() => (url = u)); }
	}
	$effect(() => {
		if (!is_desktop || !wv) return;
		const on = (e: any) => e.url && (field = e.url);
		wv.addEventListener('did-navigate', on); wv.addEventListener('did-navigate-in-page', on);
		return () => { wv?.removeEventListener('did-navigate', on); wv?.removeEventListener('did-navigate-in-page', on); };
	});
</script>

<div class="safari">
	<header class="app-window-drag-handle">
		<button onclick={() => nav('back')} aria-label="Back">‹</button>
		<button onclick={() => nav('forward')} aria-label="Forward">›</button>
		<form onsubmit={(e) => { e.preventDefault(); go(field); }}>
			<input bind:value={field} placeholder="Search or enter website name" spellcheck="false" />
		</form>
		<button onclick={() => nav('reload')} aria-label="Reload">⟳</button>
		{#if !is_desktop && url}<button onclick={() => window.open(url, '_blank')} aria-label="Open in new tab">↗</button>{/if}
	</header>

	{#if !url}
		<div class="start">
			<h1>Favorites</h1>
			<div class="tiles">{#each tiles as [n, u], i}<button style="--i:{i}" onclick={() => go(u)}><span>{n[0]}</span>{n}</button>{/each}</div>
		</div>
	{:else if is_desktop}
		<webview bind:this={wv} src={url} partition="persist:safari" allowpopups class:no-pointer={is_being_dragged}></webview>
	{:else}
		<iframe src={url} title="Safari" class:no-pointer={is_being_dragged}></iframe>
		<p class="note">Many sites refuse to be embedded in a page. The desktop app browses any site; use ↗ to open this one in a new tab.</p>
	{/if}
</div>

<style>
	.safari { display: grid; grid-template-rows: auto 1fr; height: 100%; border-radius: inherit; overflow: hidden; background: hsla(var(--system-color-light-hsl), 0.85); backdrop-filter: blur(30px); position: relative; font-family: var(--system-font-family); color: var(--system-color-dark); }
	header { display: flex; align-items: center; gap: 0.4rem; padding: 0.7rem 0.8rem 0.6rem 5.6rem; }
	header button { width: 2rem; height: 2rem; border-radius: 50%; background: hsla(var(--system-color-light-hsl), 0.6); box-shadow: inset 0 1px 0 #fff8, 0 1px 3px #0002; transition: transform 380ms var(--ease-bounce); } header button:active { transform: scale(0.85); }
	form { flex: 1; } input { width: 100%; height: 2rem; padding: 0 1rem; border-radius: 99px; background: hsla(var(--system-color-dark-hsl), 0.09); text-align: center; outline: 0; transition: background-color 250ms, box-shadow 250ms; color: inherit; font: inherit; font-size: 0.85rem; }
	input:focus { text-align: left; background: hsla(var(--system-color-light-hsl), 0.9); box-shadow: 0 0 0 3px hsl(var(--system-color-primary-hsl, 211 100% 50%) / 0.45); }
	webview, iframe { width: 100%; height: 100%; border: 0; background: white; } .no-pointer { pointer-events: none; }
	.note { position: absolute; left: 50%; bottom: 0.8rem; translate: -50% 0; padding: 0.5rem 1rem; border-radius: 99px; background: #000a; color: #fff; font-size: 0.75rem; max-width: 90%; text-align: center; animation: up 600ms var(--ease-spring) 400ms both; }
	.start { padding: 2rem 3rem; overflow: auto; } h1 { font-size: 1.2rem; font-weight: 600; margin-bottom: 1rem; }
	.tiles { display: grid; grid-template-columns: repeat(auto-fill, 7rem); gap: 1.2rem; }
	.tiles button { display: grid; justify-items: center; gap: 0.5rem; font-size: 0.8rem; animation: up 520ms var(--ease-spring) both; animation-delay: calc(var(--i) * 40ms); transition: transform 420ms var(--ease-bounce); } .tiles button:hover { transform: translateY(-3px); } .tiles button:active { transform: scale(0.92); }
	.tiles span { width: 4.2rem; height: 4.2rem; display: grid; place-items: center; font-size: 1.8rem; font-weight: 600; border-radius: 1.3rem; background: hsla(var(--system-color-light-hsl), 0.7); box-shadow: inset 0 1px 1px #fff, 0 6px 16px #0002; }
	@keyframes up { from { opacity: 0; translate: 0 14px; } }
</style>
