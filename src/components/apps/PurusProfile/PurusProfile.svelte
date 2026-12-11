<script lang="ts">
	import { author } from '🍎/configs/author.config.ts';
</script>

<section class="container">
	<header class="titlebar app-window-drag-handle"></header>

	<div class="card">
		<div class="avatar" aria-hidden="true">a</div>

		<h1>{author.handle}</h1>
		<p class="tagline">{author.tagline}</p>

		<p>
			{author.project} is a love letter to macOS Tahoe: real refraction at the glass edges, specular
			light that follows your cursor, and springs everywhere. Try the Liquid Glass picker in Control
			Center to switch between Clear, Regular and Tinted.
		</p>
	</div>
</section>

<style>
	.container {
		height: 100%;
		display: grid;
		place-items: center;
		border-radius: inherit;
		background: linear-gradient(160deg, hsl(222 60% 18%), hsl(285 55% 26%) 55%, hsl(18 80% 40%));
		color: white;
	}

	.titlebar {
		position: absolute;
		inset: 0 0 auto 0;
		padding: 1.2rem;
	}

	.card {
		width: min(26rem, 86%);
		padding: 2.5rem 2rem;
		border-radius: 2rem;
		text-align: center;
		display: grid;
		gap: 0.8rem;
		justify-items: center;
		line-height: 1.5;
		font-size: 0.95rem;
	}

	.card {
		background: rgb(255 255 255 / 0.12);
		backdrop-filter: blur(18px) saturate(1.6);
		box-shadow:
			inset 0 1px 1px rgb(255 255 255 / 0.5),
			0 20px 50px rgb(0 0 0 / 0.3);
	}

	.avatar {
		width: 6.5rem;
		height: 6.5rem;
		display: grid;
		place-items: center;
		border-radius: 50%;
		font-size: 3.6rem;
		font-weight: 600;
		background: radial-gradient(circle at 30% 20%, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.08));
		box-shadow: inset 0 1px 2px rgb(255 255 255 / 0.7), 0 8px 24px rgb(0 0 0 / 0.3);
	}

	h1 {
		font-size: 1.7rem;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.tagline {
		opacity: 0.85;
	}
</style>
