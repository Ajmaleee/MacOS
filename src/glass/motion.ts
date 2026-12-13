/**
 * Spring motion, using liquid-ui's model and constants (references/motion-and-reactions.md).
 * Everything moves on damped springs, never fixed-duration eases.
 */
export type Spring = { omega: number; zeta: number };
export type State = { x: number; v: number };

/** liquid-ui's SPRINGS vocabulary + the MENU / dialog numbers. omega = 2π / (visualDuration · 1.2). */
export const SPRINGS = {
	press: { omega: 16, zeta: 0.6 },
	hoverX: { omega: 17, zeta: 0.42 },
	hoverY: { omega: 12, zeta: 0.34 },
	dialog: { omega: 16, zeta: 0.6 }, // mass 1 / stiffness 256 / damping 19.2
	menuOpen: { omega: (2 * Math.PI) / (0.94 * 1.2), zeta: 0.82 }, // open .94 s, bounce .18
	menuClose: { omega: (2 * Math.PI) / (0.56 * 1.2), zeta: 0.9 }, // close .56 s, bounce .1
} satisfies Record<string, Spring>;

/** Exact closed-form step: stable at any dt. Returns true while still moving. */
export function step_spring(s: State, target: number, { omega, zeta }: Spring, dt: number) {
	const d = s.x - target;
	if (zeta > 0.9995) {
		const b = s.v + omega * d;
		const e = Math.exp(-omega * dt);
		s.x = target + (d + b * dt) * e;
		s.v = (s.v - omega * b * dt) * e;
	} else {
		const wd = omega * Math.sqrt(1 - zeta * zeta);
		const b = (s.v + zeta * omega * d) / wd;
		const e = Math.exp(-zeta * omega * dt);
		const c = Math.cos(wd * dt);
		const si = Math.sin(wd * dt);
		const x = (d * c + b * si) * e;
		s.x = target + x;
		s.v = e * wd * (b * c - d * si) - zeta * omega * x;
	}
	const k = Math.max(1, Math.abs(target));
	const settled = Math.abs(s.x - target) < 5e-4 * k && Math.abs(s.v) < 0.005 * k;
	if (settled) {
		s.x = target;
		s.v = 0;
	}
	return !settled;
}

/** A spring as a Svelte transition easing: progress t∈[0,1] over `seconds`. */
export function spring_ease({ omega, zeta }: Spring, seconds: number) {
	return (t: number) => {
		const tau = t * seconds;
		if (zeta > 0.9995) return 1 - (1 + omega * tau) * Math.exp(-omega * tau);
		const wd = omega * Math.sqrt(1 - zeta * zeta);
		return 1 - Math.exp(-zeta * omega * tau) * (Math.cos(wd * tau) + ((zeta * omega) / wd) * Math.sin(wd * tau));
	};
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type GrowParams = {
	open: boolean;
	/** Where the surface swells out of, in the node's own coordinates (default: top-left). */
	origin?: (node: HTMLElement) => [number, number];
};

/**
 * Grow popup (liquid-ui "MENU"): the surface is thrown out of its control and swells into place.
 * Open and close are separate springs; an interrupted close continues from where it is.
 * Uses the individual CSS `scale` property so it never fights an element's own `transform`.
 */
export function grow(node: HTMLElement, params: GrowParams) {
	const s: State = { x: params.open ? 1 : 0, v: 0 };
	let target = params.open ? 1 : 0;
	let raf = 0;
	let last = 0;
	let p = params;

	const apply = () => {
		const t = s.x;
		// wide edge leads, the cross side follows slower (reach vs reachAcross)
		const sx = 0.5 + 0.5 * t;
		const sy = 0.22 + 0.78 * t;
		node.style.scale = `${sx} ${sy}`;
		node.style.opacity = String(Math.max(0, Math.min(1, t * 2.4)));
		node.style.filter = t < 0.999 ? `blur(${Math.max(0, 1 - t) * 6}px)` : '';
	};

	const frame = (ts: number) => {
		const dt = Math.min(0.05, (ts - last) / 1000);
		last = ts;
		const moving = step_spring(s, target, target ? SPRINGS.menuOpen : SPRINGS.menuClose, dt);
		apply();
		raf = moving ? requestAnimationFrame(frame) : 0;
	};

	function go(open: boolean) {
		target = open ? 1 : 0;
		if (reduced()) {
			s.x = target;
			s.v = 0;
			apply();
			return;
		}
		if (open) {
			const [ox, oy] = p.origin?.(node) ?? [0, 0];
			node.style.transformOrigin = `${ox}px ${oy}px`;
		}
		last = performance.now();
		if (!raf) raf = requestAnimationFrame(frame);
	}

	node.style.transformOrigin = '0 0';
	apply();
	if (params.open) go(true);

	return {
		update(next: GrowParams) {
			const changed = next.open !== p.open;
			p = next;
			if (changed) go(next.open);
		},
		destroy() {
			cancelAnimationFrame(raf);
		},
	};
}
