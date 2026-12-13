# Tahoe Web

Live at **https://mactahoe.pages.dev** · Desktop builds in the repository's Releases.

A macOS Tahoe desktop that runs in your browser, built around the part everyone notices first: **Liquid Glass**.

![Tahoe Web demo](docs/demo.gif)

The Dock, menus, Control Center and dialogs are not blurred rectangles. Each one is a small slab of glass with a curved edge, and the wallpaper behind it genuinely bends where the edge curves.

## How the glass works

Every glass surface (Dock, tooltips, menus, Control Center, dialogs, notifications) is drawn by [liquid-ui](https://github.com/bilalgursen/liquid-glass), a WebGL2 lens that refracts the picture behind it:

1. The wallpaper is a real `<img id="lg-backdrop">`. The engine uploads it as a texture.
2. Each glass element is mounted with the `use:glass` action (`src/glass/glass.ts`), which asks the engine for a `clear` or `frosted` material.
3. The shader bends the wallpaper at the rim, splits colour, frosts the middle and adds rim light and spring reactions.
4. Each element keeps its own CSS look (`src/css/glass.css`) until the first glass frame, and permanently if WebGL2 isn't available.

The engine lives, unmodified, in `public/vendor/liquid-glass.js` with its MIT notice next to it. Glass bends the wallpaper only, not windows that pass behind it.

Open Control Center and try **Liquid Glass: Clear / Regular / Tinted** for the CSS fallback look.

### Browser support

| Browser | Result |
| --- | --- |
| Any browser with WebGL2 (Chrome, Edge, Safari, Firefox) | Full refraction |
| No WebGL2 | CSS frosted blur plus rim light |

## Run it

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm build
```

## Desktop app (Windows, Linux, macOS)

The same UI also ships as an Electron app that behaves like a small virtual machine on your desktop:

- **Real Finder.** Browse, create, rename and trash files on your actual disk. In the browser the same Finder runs on a virtual disk.
- **Safari that browses everything.** The desktop app uses a real `<webview>`, so sites that refuse to be embedded in an iframe still load.
- **Music** plays your own files and uses the Control Center volume slider. Double-click a song in Finder to play it.
- **Full screen** with `F11`. *Shut Down* in the Apple menu quits the app; *Restart* reloads it.

### Build it

```bash
pnpm install
pnpm desktop        # build the UI and run it in Electron
pnpm desktop:dist   # make an installer in ./release
```

### Let GitHub build it for you

Push the repo to GitHub. The **Desktop app** workflow runs on every push to `main` (and via **Actions → Run workflow**), builds a Windows installer and portable `.exe`, a Linux AppImage and a macOS dmg, and publishes them to the repository's **latest** release. Pushing a tag such as `v1.0.0` makes a versioned release. Then set `repo_url` in `src/configs/author.config.ts`: the web version's **Get Tahoe for Desktop** button (Control Center and Apple menu) opens that repository's latest release.

## Make it yours

- `src/configs/author.config.ts` holds your handle, tagline and the repository URL used by the Source dock icon.
- Glass strength per surface is the `use:glass={{ radius, bezel, strength }}` action on each component.
- Colours and glass tokens live in `src/css/theme.css` and `src/css/glass.css`.

## Credits

Built by **ajmaleee__**. It started from the open-source Svelte macOS Web project by Puru Vijay (MIT), whose copyright notice is kept in `LICENSE`. The glass engine is liquid-ui by Bilal Abdullah Gürşen (MIT, notice in `public/vendor/`), and the look follows Apple's Liquid Glass design announced with macOS Tahoe 26.
