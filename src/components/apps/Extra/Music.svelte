<script lang="ts">
	import { onMount } from 'svelte';
	import { blob_url, fs, join, kind } from '🍎/fs/fs';
	import { music, play_track, type Track } from '🍎/state/music.svelte';
	import { system_ui } from '🍎/state/system-ui.svelte';

	let audio: HTMLAudioElement;
	let time = $state(0), dur = $state(0);
	const cur = $derived(music.queue[music.index]);
	const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

	$effect(() => { if (audio) audio.volume = system_ui.volume / 100; });
	$effect(() => { if (!audio || !cur) return; cur.url; music.playing ? audio.play().catch(() => (music.playing = false)) : audio.pause(); });

	function add_files(e: Event) {
		const files = [...((e.target as HTMLInputElement).files ?? [])];
		files.forEach((f, i) => { const t = { name: f.name, url: URL.createObjectURL(f) }; i === 0 ? play_track(t) : music.queue.push(t); });
	}
	const step = (d: number) => { if (music.queue.length) { music.index = (music.index + d + music.queue.length) % music.queue.length; music.playing = true; } };

	let library = $state<string[]>([]);
	let music_dir = '';
	onMount(async () => {
		try { music_dir = (await fs.roots()).Music; library = (await fs.list(music_dir)).filter((e) => kind(e.name) === 'audio').map((e) => e.name); } catch {}
	});
	async function from_library(n: string) { play_track({ name: n, url: await blob_url(join(music_dir, n)) }); }
</script>

<div class="music">
	<div class="art app-window-drag-handle" class:spin={music.playing}><div class="disc">♪</div></div>
	<h2>{cur ? cur.name.replace(/\.[^.]+$/, '') : 'Nothing playing'}</h2>

	<input class="seek" type="range" min="0" max={dur || 1} step="0.1" value={time} style="--v:{(time / (dur || 1)) * 100}%" oninput={(e) => (audio.currentTime = +e.currentTarget.value)} />
	<div class="t"><span>{fmt(time)}</span><span>{fmt(dur)}</span></div>

	<div class="ctl">
		<button onclick={() => step(-1)} aria-label="Previous">⏮</button>
		<button class="play" onclick={() => (music.playing = !music.playing)} aria-label="Play/Pause">{music.playing ? '⏸' : '▶'}</button>
		<button onclick={() => step(1)} aria-label="Next">⏭</button>
	</div>

	<label class="add">＋ Add songs<input type="file" accept="audio/*" multiple hidden onchange={add_files} /></label>

	<div class="list">
		{#each music.queue as t, i}<button class:on={i === music.index} onclick={() => { music.index = i; music.playing = true; }}>{t.name}</button>{/each}
		{#each library.filter((n) => !music.queue.some((q) => q.name === n)) as n}<button class="lib" onclick={() => from_library(n)}>{n}</button>{/each}
		{#if !music.queue.length && !library.length}<p>Add songs, or double-click one in Finder.</p>{/if}
	</div>

	<audio bind:this={audio} src={cur?.url} ontimeupdate={() => (time = audio.currentTime)} onloadedmetadata={() => (dur = audio.duration)} onended={() => step(1)} onpause={() => (music.playing = false)} onplay={() => (music.playing = true)}></audio>
</div>

<style>
	.music { height: 100%; display: grid; grid-template-rows: auto auto auto auto auto auto 1fr; justify-items: center; gap: 0.5rem; padding: 3.2rem 1.4rem 1rem; border-radius: inherit; color: white; font-family: var(--system-font-family); background: radial-gradient(120% 80% at 50% 0%, #ff4d6d55, transparent 60%), linear-gradient(160deg, #2a1636, #14172e); overflow: hidden; }
	.art { position: absolute; inset: 0 0 auto; height: 3rem; } .art { position: relative; height: auto; inset: auto; }
	.disc { width: 8.5rem; height: 8.5rem; border-radius: 50%; display: grid; place-items: center; font-size: 3rem; background: conic-gradient(from 30deg, #ff375f, #bf5af2, #0a84ff, #ff375f); box-shadow: inset 0 2px 4px #fff8, 0 18px 40px #0007; transition: scale 600ms var(--ease-spring); }
	.spin .disc { animation: rot 6s linear infinite; scale: 1.06; } @keyframes rot { to { rotate: 360deg; } }
	h2 { font-size: 1.05rem; font-weight: 600; text-align: center; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.seek { width: 100%; -webkit-appearance: none; appearance: none; height: 6px; border-radius: 3px; background: linear-gradient(90deg, #fff var(--v), #fff3 var(--v)); } .seek::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px #0006; }
	.t { display: flex; justify-content: space-between; width: 100%; font-size: 0.7rem; opacity: 0.6; }
	.ctl { display: flex; gap: 1rem; align-items: center; } .ctl button { width: 2.6rem; height: 2.6rem; border-radius: 50%; font-size: 1.1rem; background: #fff2; box-shadow: inset 0 1px 1px #fff6; transition: transform 380ms var(--ease-bounce); color: white; } .ctl button:active { transform: scale(0.86); } .ctl .play { width: 3.4rem; height: 3.4rem; background: #fff; color: #222; }
	.add { padding: 0.35rem 1rem; border-radius: 99px; background: #fff2; font-size: 0.8rem; cursor: pointer; box-shadow: inset 0 1px 1px #fff4; }
	.list { width: 100%; overflow: auto; display: grid; align-content: start; gap: 2px; } .list button { text-align: left; padding: 0.4rem 0.8rem; border-radius: 0.8rem; font-size: 0.82rem; color: inherit; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: background-color 200ms; } .list .on { background: #ff375f; } .list .lib { opacity: 0.7; } .list p { opacity: 0.55; text-align: center; font-size: 0.8rem; padding-top: 1rem; }
</style>
