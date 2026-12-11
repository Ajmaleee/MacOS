# Tahoe Web

A macOS Tahoe desktop that runs in your browser, built around the part everyone notices first: **Liquid Glass**.

![Tahoe Web demo](docs/demo.gif)

The Dock, menus, Control Center and dialogs are not blurred rectangles. Each one is a small slab of glass with a curved edge, and the wallpaper behind it genuinely bends where the edge curves.

## How the glass works

1. For every glass element, `src/glass/glass.ts` models a convex bezel and traces a vertical ray through it with Snell's law (index 1.5).
2. The resulting displacement is baked into a map sized to that element.
3. An SVG filter reads the map with `feDisplacementMap` three times, once per colour channel at slightly different strengths, which produces the colour fringing you see on real glass edges.
4. The filter is applied to the element's backdrop with `backdrop-filter: url(#…)`.
5. `src/css/glass.css` adds the rest: tint, inner thickness shading, and a specular rim whose highlight turns toward your cursor.

Open Control Center and try **Liquid Glass: Clear / Regular / Tinted**.

### Browser support

| Browser | Result |
| --- | --- |
| Chrome, Edge, Brave, Arc | Full refraction |
| Safari, Firefox | Frosted blur plus rim light (no bending) |

Add `?glass=flat` to the URL to turn refraction off and compare.

## Run it

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm build
```

## Make it yours

- `src/configs/author.config.ts` holds your handle, tagline and the repository URL used by the Source dock icon.
- Glass strength per surface is the `use:glass={{ radius, bezel, strength }}` action on each component.
- Colours and glass tokens live in `src/css/theme.css` and `src/css/glass.css`.

## Credits

Built by **ajmaleee__**. It started from the open-source Svelte macOS Web project by Puru Vijay (MIT), whose copyright notice is kept in `LICENSE`. The refraction approach draws on public write-ups of SVG displacement-map glass, and the look follows Apple's Liquid Glass design announced with macOS Tahoe 26.
