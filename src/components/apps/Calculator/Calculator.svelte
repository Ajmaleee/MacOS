<script lang="ts">
	import Plus from '~icons/ic/outline-plus';
	import Equal from '~icons/ic/round-equals';
	import Minus from '~icons/ic/round-minus';
	import PlusMinus from '~icons/majesticons/plus-minus-2';
	import Division from '~icons/ph/divide-bold';
	import Multiply from '~icons/uil/multiply';
</script>

<section class="container glass-regular glass-refract glass-chromatic glass-specular" style="--corner-radius: 0 0 12px 12px;">
	<header class="app-window-drag-handle glass-window-titlebar glass-specular" style="--corner-radius: 12px 12px 0 0;"></header>

	<section class="show-area glass-ultra-thin glass-liquid-edge glass-specular" style="--corner-radius: 8px;"></section>

	<section class="buttons-container">
		<button class="top-row-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> AC </button>
		<button class="top-row-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;">
			<PlusMinus />
		</button>
		<button class="top-row-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> % </button>
		<button class="operation-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;">
			<Division />
		</button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 7 </button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 8 </button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 9 </button>
		<button class="operation-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;">
			<Multiply />
		</button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 4 </button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 5 </button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 6 </button>
		<button class="operation-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;">
			<Minus />
		</button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 1 </button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 2 </button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> 3 </button>
		<button class="operation-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> <Plus /> </button>
		<button class="number-button glass-button glass-interactive spring-momentum curved-bottom-left-button" style:grid-column="1 / span 2" style="--corner-radius: 10px 0 10px 0;">
			0
		</button>
		<button class="number-button glass-button glass-interactive spring-momentum" style="--corner-radius: 10px;"> . </button>
		<button class="operation-button glass-button glass-interactive spring-momentum curved-bottom-right-button" style="--corner-radius: 10px;"> <Equal /> </button>
	</section>
</section>

<style>
	header {
		padding: 0.5rem 0.75rem;
		height: 2.5rem;
	}

	.container {
		height: 100%;
		width: 100%;

		display: grid;
		grid-template-rows: auto auto 1fr;

		font-family: var(--system-font-family) !important;

		overflow: hidden;
	}

	.buttons-container {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(5, 1fr);
		gap: 0.5rem;

		padding: 1rem;

		margin: 0;

		& > button {
			font-size: 1.414rem;
			font-weight: 400 !important;
			color: var(--glass-text-primary);
			fill: var(--glass-text-primary);
		}

		:global(svg) {
			font-size: 1.2rem;
		}
	}

	.top-row-button {
		background: var(--glass-thin-bg);
		backdrop-filter: blur(var(--glass-thin-blur)) saturate(var(--glass-thin-saturation));
		border: 1px solid var(--glass-thin-border);
	}

	.number-button {
		background: var(--glass-regular-bg);
		backdrop-filter: blur(var(--glass-regular-blur)) saturate(var(--glass-regular-saturation));
		border: 1px solid var(--glass-regular-border);
	}

	.operation-button {
		background: linear-gradient(
			135deg,
			hsl(37deg 98% 51%) 0%,
			hsl(37deg 90% 45%) 100%
		);
		border: 1px solid hsl(37deg 90% 40%);
		color: white !important;
		fill: white !important;
		box-shadow:
			0 2px 8px hsla(37deg 98% 51%, 0.3),
			inset 0 1px 0 hsla(37deg 100% 70%, 0.2);
	}

	.curved-bottom-left-button {
		border-radius: 0 0 0 0.75rem;
	}

	.curved-bottom-right-button {
		border-radius: 0 0 0.75rem 0;
	}

	.show-area {
		font-size: 3rem;
		color: var(--glass-text-primary);
		text-align: end;
		font-weight: 200;

		overflow: auto;

		padding: 1.5rem;

		background: var(--glass-ultra-thin-bg);
		backdrop-filter: blur(var(--glass-ultra-thin-blur)) saturate(var(--glass-ultra-thin-saturation));
		border: 1px solid var(--glass-ultra-thin-border);
		border-top: none;
		border-bottom: none;
	}

	:global(.tl-container.calculator) {
		top: 0.7rem;
		left: 0.7rem;
	}
</style>