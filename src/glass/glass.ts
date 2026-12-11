/**
 * Liquid Glass engine.
 *
 * For every glass surface we model a slab of glass with a convex "squircle" bezel,
 * refract a vertical ray through it with Snell's law, and bake the resulting 2D
 * displacement into a map. An SVG filter feeds that map to feDisplacementMap (once
 * per colour channel, with slightly different strengths = chromatic aberration) and
 * the filter is applied to the element's backdrop. Chromium only; every other browser
 * gets the blur + specular-rim fallback from glass.css.
 */

export type GlassOptions = {
	/** Corner radius in px. Defaults to the element's computed border-radius. */
	radius?: number;
	/** Width of the curved edge in px. */
	bezel?: number;
	/** Max displacement in px at the very edge. */
	strength?: number;
	/** Chromatic aberration, 0 – 0.2. */
	aberration?: number;
	/** Index of refraction. Real glass is ~1.5. */
	ior?: number;
};

const NS = 'http://www.w3.org/2000/svg';

export const supports_refraction =
	typeof navigator !== 'undefined' &&
	/Chrome\//.test(navigator.userAgent) &&
	new URLSearchParams(location.search).get('glass') !== 'flat';

let defs: SVGDefsElement | undefined;
let uid = 0;

function get_defs() {
	if (defs) return defs;
	const svg = document.createElementNS(NS, 'svg');
	// Must not be display:none, or the filters are never resolved.
	svg.setAttribute('width', '0');
	svg.setAttribute('height', '0');
	svg.setAttribute('aria-hidden', 'true');
	svg.style.cssText = 'position:fixed;pointer-events:none;';
	defs = document.createElementNS(NS, 'defs');
	svg.append(defs);
	document.body.append(svg);
	return defs;
}

/** Signed-distance rounded rectangle: returns [distance inside the edge, inward nx, inward ny]. */
function edge_info(x: number, y: number, w: number, h: number, r: number) {
	const px = x - w / 2;
	const py = y - h / 2;
	const qx = Math.abs(px) - (w / 2 - r);
	const qy = Math.abs(py) - (h / 2 - r);
	const ox = Math.max(qx, 0);
	const oy = Math.max(qy, 0);
	const out = Math.hypot(ox, oy);
	const sdf = out + Math.min(Math.max(qx, qy), 0) - r;
	let nx = 0;
	let ny = 0;
	if (qx > 0 && qy > 0) {
		nx = Math.sign(px) * (ox / out);
		ny = Math.sign(py) * (oy / out);
	} else if (qx > qy) nx = Math.sign(px);
	else ny = Math.sign(py);
	// outward normal -> inward
	return [-sdf, -nx, -ny] as const;
}

/** Convex squircle surface: height and slope as a function of t (0 = rim, 1 = flat top). */
function surface(t: number) {
	const u = 1 - t;
	const h = Math.pow(1 - Math.pow(u, 4), 0.25);
	const slope = Math.pow(u, 3) * Math.pow(Math.max(1 - Math.pow(u, 4), 1e-4), -0.75);
	return { h, slope };
}

function make_map(w: number, h: number, r: number, bezel: number, ior: number) {
	// Map resolution is capped; bilinear upscaling keeps the gradient smooth.
	const s = Math.min(1, Math.sqrt(140000 / (w * h)));
	const mw = Math.max(2, Math.round(w * s));
	const mh = Math.max(2, Math.round(h * s));
	const canvas = document.createElement('canvas');
	canvas.width = mw;
	canvas.height = mh;
	const ctx = canvas.getContext('2d')!;
	const img = ctx.createImageData(mw, mh);

	const radial = new Float32Array(mw * mh);
	let max = 1e-6;

	// 1. Snell's law on the bezel -> lateral displacement magnitude
	for (let j = 0; j < mh; j++) {
		for (let i = 0; i < mw; i++) {
			const [d] = edge_info((i + 0.5) / s, (j + 0.5) / s, w, h, r);
			const t = d / bezel;
			let disp = 0;
			if (d >= 0 && t < 1) {
				const { slope } = surface(Math.max(t, 0.002));
				const theta = Math.atan(Math.min(slope * 0.9, 12));
				const refracted = Math.asin(Math.sin(theta) / ior);
				disp = Math.tan(theta - refracted);
			}
			radial[j * mw + i] = disp;
			if (disp > max) max = disp;
		}
	}

	// 2. Encode as (R,G) = 128 + 127 * inward direction * normalised magnitude
	for (let j = 0; j < mh; j++) {
		for (let i = 0; i < mw; i++) {
			const k = j * mw + i;
			const [d, nx, ny] = edge_info((i + 0.5) / s, (j + 0.5) / s, w, h, r);
			const m = d >= 0 ? radial[k] / max : 0;
			img.data[k * 4] = 128 + 127 * nx * m;
			img.data[k * 4 + 1] = 128 + 127 * ny * m;
			img.data[k * 4 + 2] = 128;
			img.data[k * 4 + 3] = 255;
		}
	}
	ctx.putImageData(img, 0, 0);
	return canvas.toDataURL('image/png');
}

function channel_matrix(c: 'r' | 'g' | 'b') {
	const keep = { r: 0, g: 1, b: 2 }[c];
	const rows = [0, 1, 2].map((row) =>
		row === keep ? [0, 1, 2, 3, 4].map((col) => (col === keep ? 1 : 0)) : [0, 0, 0, 0, 0],
	);
	rows.push([0, 0, 0, 1, 0]);
	return rows.flat().join(' ');
}

function build_filter(id: string) {
	const f = document.createElementNS(NS, 'filter');
	f.setAttribute('id', id);
	// objectBoundingBox units: the filter region is exactly the element's box.
	// (userSpaceOnUse silently does nothing inside backdrop-filter.)
	f.setAttribute('x', '0');
	f.setAttribute('y', '0');
	f.setAttribute('width', '1');
	f.setAttribute('height', '1');
	f.setAttribute('color-interpolation-filters', 'sRGB');
	const img = document.createElementNS(NS, 'feImage');
	img.setAttribute('preserveAspectRatio', 'none');
	img.setAttribute('x', '0');
	img.setAttribute('y', '0');
	img.setAttribute('result', 'map');
	f.append(img);

	const disp: SVGFEDisplacementMapElement[] = [];
	(['r', 'g', 'b'] as const).forEach((c) => {
		const d = document.createElementNS(NS, 'feDisplacementMap');
		d.setAttribute('in', 'SourceGraphic');
		d.setAttribute('in2', 'map');
		d.setAttribute('xChannelSelector', 'R');
		d.setAttribute('yChannelSelector', 'G');
		d.setAttribute('result', `d${c}`);
		const m = document.createElementNS(NS, 'feColorMatrix');
		m.setAttribute('in', `d${c}`);
		m.setAttribute('type', 'matrix');
		m.setAttribute('values', channel_matrix(c));
		m.setAttribute('result', c);
		f.append(d, m);
		disp.push(d);
	});
	const b1 = document.createElementNS(NS, 'feBlend');
	b1.setAttribute('in', 'r');
	b1.setAttribute('in2', 'g');
	b1.setAttribute('mode', 'screen');
	b1.setAttribute('result', 'rg');
	const b2 = document.createElementNS(NS, 'feBlend');
	b2.setAttribute('in', 'rg');
	b2.setAttribute('in2', 'b');
	b2.setAttribute('mode', 'screen');
	f.append(b1, b2);
	return { f, img, disp };
}

/* ---- Specular light: every glass surface is lit from where the pointer is. ---- */

const lit = new Set<{ el: HTMLElement; angle: number }>();
let pointer = { x: innerWidth * 0.3, y: -200 };
let raf = 0;

function tick() {
	raf = 0;
	let moving = false;
	for (const item of lit) {
		const r = item.el.getBoundingClientRect();
		if (r.width === 0) continue;
		const target =
			(Math.atan2(pointer.y - (r.top + r.height / 2), pointer.x - (r.left + r.width / 2)) * 180) /
				Math.PI +
			90;
		let delta = ((target - item.angle + 540) % 360) - 180;
		item.angle += delta * 0.12;
		if (Math.abs(delta) > 0.2) moving = true;
		item.el.style.setProperty('--glass-angle', `${item.angle.toFixed(1)}deg`);
	}
	if (moving) raf = requestAnimationFrame(tick);
}

if (typeof window !== 'undefined') {
	addEventListener(
		'pointermove',
		(e) => {
			pointer = { x: e.clientX, y: e.clientY };
			if (!raf) raf = requestAnimationFrame(tick);
		},
		{ passive: true },
	);
}

export function glass(node: HTMLElement, options: GlassOptions = {}) {
	node.classList.add('glass');
	const entry = { el: node, angle: -45 };
	lit.add(entry);
	if (!raf) raf = requestAnimationFrame(tick);

	let opts = options;
	let filter: ReturnType<typeof build_filter> | undefined;
	let id = '';
	let last = '';

	if (supports_refraction) {
		id = `lg-${++uid}`;
		filter = build_filter(id);
		get_defs().append(filter.f);
		node.style.setProperty('--glass-filter', `url(#${id})`);
	}

	function update() {
		if (!filter) return;
		const w = Math.round(node.offsetWidth);
		const h = Math.round(node.offsetHeight);
		if (w < 4 || h < 4) return;

		const cs = getComputedStyle(node);
		const radius = Math.min(
			opts.radius ?? (parseFloat(cs.borderTopLeftRadius) || 16),
			w / 2,
			h / 2,
		);
		const bezel = Math.min(opts.bezel ?? Math.max(10, radius * 0.9), Math.min(w, h) / 2);
		const ior = opts.ior ?? 1.5;
		const key = [w, h, radius, bezel, ior].join();

		const { img, disp } = filter!;
		const strength = opts.strength ?? Math.min(22, bezel * 0.8);
		const aberr = opts.aberration ?? 0.07;

		// feImage must be sized in px, a percentage resolves against the viewport
		img.setAttribute('width', String(w));
		img.setAttribute('height', String(h));
		const s = strength * 2;
		disp[0].setAttribute('scale', String(s * (1 + aberr)));
		disp[1].setAttribute('scale', String(s));
		disp[2].setAttribute('scale', String(s * (1 - aberr)));

		if (key !== last) {
			last = key;
			img.setAttribute('href', make_map(w, h, radius, bezel, ior));
		}
	}

	let pending = 0;
	const ro = new ResizeObserver(() => {
		cancelAnimationFrame(pending);
		pending = requestAnimationFrame(update);
	});
	ro.observe(node);
	update();

	return {
		update(next: GlassOptions = {}) {
			opts = next;
			last = '';
			update();
		},
		destroy() {
			ro.disconnect();
			lit.delete(entry);
			filter?.f.remove();
		},
	};
}
