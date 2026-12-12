<script lang="ts">
	let now = $state(new Date());
	let running = $state(false), elapsed = $state(0), last = 0;
	$effect(() => { const t = setInterval(() => { now = new Date(); if (running) { elapsed += performance.now() - last; last = performance.now(); } }, 50); return () => clearInterval(t); });
	const toggle = () => { running = !running; last = performance.now(); };
	const s = $derived(now.getSeconds() + now.getMilliseconds() / 1000), m = $derived(now.getMinutes() + s / 60), h = $derived((now.getHours() % 12) + m / 60);
	const fmt = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`;
</script>

<div class="clock app-window-drag-handle">
	<div class="face">
		{#each Array(12) as _, i}<i style="rotate:{i * 30}deg"></i>{/each}
		<u style="rotate:{h * 30}deg" class="h"></u><u style="rotate:{m * 6}deg" class="m"></u><u style="rotate:{s * 6}deg" class="s"></u><em></em>
	</div>
	<p class="digital">{now.toLocaleTimeString()}</p>
	<div class="sw"><b>{fmt(elapsed)}</b>
		<button onclick={toggle}>{running ? 'Stop' : 'Start'}</button><button onclick={() => { running = false; elapsed = 0; }}>Reset</button></div>
</div>

<style>
	.clock { height: 100%; display: grid; place-content: center; justify-items: center; gap: 0.8rem; border-radius: inherit; background: linear-gradient(160deg, #1b1f3a, #3b1d52); color: white; font-family: var(--system-font-family); }
	.face { position: relative; width: 13rem; height: 13rem; border-radius: 50%; background: rgb(255 255 255 / 0.12); box-shadow: inset 0 1px 2px #fff8, inset 0 -6px 18px #0004, 0 18px 40px #0006; backdrop-filter: blur(10px); }
	i { position: absolute; inset: 0; } i::before { content: ''; position: absolute; left: 50%; top: 6px; width: 2px; height: 10px; margin-left: -1px; background: #fffb; border-radius: 1px; }
	u { position: absolute; left: 50%; bottom: 50%; transform-origin: bottom; border-radius: 3px; background: white; }
	.h { width: 5px; height: 3rem; margin-left: -2.5px; } .m { width: 3px; height: 4.6rem; margin-left: -1.5px; } .s { width: 1.5px; height: 5.2rem; margin-left: -0.75px; background: #ff9f0a; }
	em { position: absolute; inset: 50% auto auto 50%; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: #ff9f0a; }
	.digital { font-size: 1.5rem; font-weight: 500; opacity: 0.9; }
	.sw { display: flex; align-items: center; gap: 0.5rem; } b { font: 600 1.1rem ui-monospace, Menlo, monospace; min-width: 6.5rem; }
	button { padding: 0.3rem 0.9rem; border-radius: 99px; background: #fff3; transition: transform 380ms var(--ease-bounce); } button:active { transform: scale(0.9); }
</style>
