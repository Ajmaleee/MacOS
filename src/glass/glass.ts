/**
 * Glass surfaces are drawn by liquid-ui (bilalgursen/liquid-glass, MIT): a WebGL2 lens that
 * refracts the wallpaper at the rim, splits colour, frosts and lights it, with spring reactions.
 * Source: public/vendor/liquid-glass.js (verbatim). This file only mounts it.
 *
 * The engine needs a real <img>/<canvas> as its backdrop: Wallpaper.svelte renders #lg-backdrop.
 * Every element keeps its CSS look (glass.css) until the first glass frame, and permanently
 * if WebGL2 is unavailable.
 */
export type GlassOptions = {
	/** clear bends the page; frosted blurs + tints (use it behind text); card is a calm frosted panel. */
	material?: 'clear' | 'frosted' | 'card' | 'tinted';
	/** Corner radius in px, or 'pill'. */
	radius?: number | 'pill';
	tint?: number;
	refraction?: number;
	bevel?: number;
	/** Reactions: hover swell, press growth, gel pull. Off for big surfaces. */
	interactive?: boolean;
};

let engine: any = null;
const waiting = new Set<() => void>();
let polling = false;

const backdrop = () => document.getElementById('lg-backdrop') as HTMLImageElement | null;

function ready() {
	const bd = backdrop();
	const LG = (window as any).LiquidGlass;
	if (!LG || !bd || !bd.complete || !bd.naturalWidth) return false;
	engine ??= LG.create({ backdrop: bd, fit: 'cover', theme: 'auto' });
	return true;
}

function poll() {
	if (ready()) {
		waiting.forEach((f) => f());
		waiting.clear();
		polling = false;
	} else requestAnimationFrame(poll);
}

/** Call after the wallpaper image changes. */
export const refresh_backdrop = () => engine?.invalidateBackdrop();

export const glass_supported = () => !!engine && engine.supported !== false;

export function glass(node: HTMLElement, options: GlassOptions = {}) {
	node.classList.add('glass');
	let opts = options;
	let g: any;
	let dead = false;

	const build = () => {
		// Only send keys that are set: an explicit `undefined` would overwrite the engine's presets.
		const out: Record<string, unknown> = { material: opts.material ?? 'clear' };
		for (const k of ['radius', 'tint', 'refraction', 'bevel'] as const) if (opts[k] !== undefined) out[k] = opts[k];
		if (opts.interactive === false) Object.assign(out, { swell: false, press: false, pull: false, glow: false });
		return out;
	};
	const mount = () => {
		if (dead) return;
		g = engine.attach(node, build());
	};

	if (ready()) mount();
	else {
		waiting.add(mount);
		if (!polling) {
			polling = true;
			poll();
		}
	}

	return {
		update(next: GlassOptions = {}) {
			opts = next;
			if (!engine || dead) return;
			g?.destroy?.();
			mount();
		},
		destroy() {
			dead = true;
			waiting.delete(mount);
			g?.destroy?.();
		},
	};
}

/**
 * Segmented control whose selection travels as a glass lens (liquid-ui `tabs`):
 * the highlight leaves, swells into clear glass that bends what it passes, then settles.
 * Children need [data-value]. Falls back to the plain CSS highlight without WebGL2.
 */
export function glass_tabs(node: HTMLElement, opts: { value: string; onChange: (v: string) => void }) {
	let tabs: any;
	let dead = false;
	const mount = () => {
		if (dead) return;
		tabs = engine.tabs(node, { value: opts.value, onChange: (v: string) => opts.onChange(v) });
		node.dataset.lens = '';
	};
	if (ready()) mount();
	else {
		waiting.add(mount);
		if (!polling) {
			polling = true;
			poll();
		}
	}
	return {
		update(next: typeof opts) {
			opts = next;
			tabs?.select(next.value);
		},
		destroy() {
			dead = true;
			waiting.delete(mount);
			tabs?.glass?.destroy?.();
		},
	};
}
