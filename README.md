<div align="center">
  <img src="https://raw.githubusercontent.com/puruvj/macos-web/main/public/favicon.ico" alt="macOS Web Logo" width="128" height="128" style="border-radius: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.3);" />
  
  <h1 style="font-size: 3rem; font-weight: 700; letter-spacing: -0.02em; background: linear-gradient(135deg, #0a85ff 0%, #00d4ff 50%, #00ff88 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
    macOS Web — Liquid Glass Edition
  </h1>
  
  <p style="font-size: 1.25rem; color: #666; max-width: 600px; margin: 1.5rem auto; line-height: 1.6;">
    A pixel-perfect recreation of macOS desktop experience in the browser, rebuilt with Apple's latest <strong>Liquid Glass</strong> design language — featuring real-time refraction, chromatic aberration, caustic light patterns, and spring-driven animations that feel alive.
  </p>
</div>

<div align="center">
  <a href="https://macos-web-liquid-glass.vercel.app">
    <img src="https://img.shields.io/badge/Live%20Demo-macos--web--liquid--glass.vercel.app-0a85ff?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://github.com/ajmaleee/macos-web-liquid-glass">
    <img src="https://img.shields.io/badge/GitHub-ajmaleee/macos--web--liquid--glass-181818?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository" />
  </a>
  <img src="https://img.shields.io/badge/Svelte-5-FF3E00?style=for-the-badge&logo=svelte&logoColor=white" alt="Svelte 5" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/PWA-Ready-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Ready" />
</div>

---

## ✨ What's New — Liquid Glass Design System

This isn't just a visual refresh. Every surface, every interaction, every animation has been rebuilt from the ground up using Apple's latest design language introduced in macOS Sequoia / iOS 18.

### 🔮 Material System
| Material | Thickness | Blur | Use Case |
|----------|-----------|------|----------|
| **Ultra-thin** | 8% opacity | 8px | Subtle overlays, progress bars |
| **Thin** | 12% opacity | 16px | Tooltips, popovers, menus |
| **Regular** | 18% opacity | 24px | Sidebars, window chrome, cards |
| **Thick** | 28% opacity | 32px | Dock, modals, sheets |
| **Ultra-thick** | 40% opacity | 48px | System dialogs, bootup screen |
| **Bar** | 22% opacity | 28px | Menu bar, title bars |

### 🌈 Optical Effects
- **Real-time Refraction** — Light bends at glass edges using CSS conic gradients
- **Chromatic Aberration** — Subtle RGB separation at material boundaries
- **Caustic Light Patterns** — Animated light caustics that drift across surfaces
- **Specular Highlights** — Dynamic edge highlights that catch virtual light
- **Liquid Edge Bending** — Surface tension simulation at rounded corners

### ⚡ Spring-Driven Animations (Apple's Physics)
```
Critical Damping (UI reposition):     damping: 1.0,  response: 0.35s
Momentum/Flick (gesture release):     damping: 0.8,  response: 0.35s
Bouncy (emphasis, loading):           damping: 0.6,  response: 0.45s
```

- **Velocity Handoff** — Drag-to-animation seamlessly preserves finger velocity
- **Momentum Projection** — Flicks land where physics says they should, not nearest snap point
- **Interruptible Everything** — Grab any animation mid-flight, reverse it, throw it
- **Rubber Banding** — Soft resistance at boundaries, never hard stops

### ♿ Accessibility First
- `prefers-reduced-motion` — Instant cross-fades, no springs
- `prefers-reduced-transparency` — Solid surfaces, zero blur
- `prefers-contrast: more` — High-contrast borders, bold text
- Full keyboard navigation, ARIA labels, focus management

---

## 🏗 Architecture

```
src/
├── components/
│   ├── Dock/              # Liquid glass dock with magnification
│   ├── TopBar/            # Menu bar, Action Center, notch
│   ├── Desktop/
│   │   ├── Window/        # Liquid glass windows with title bars
│   │   ├── ContextMenu    # Glass popovers
│   │   └── SystemUI/      # Dialogs, notifications
│   └── apps/              # Calculator, Calendar, VS Code, App Store, Wallpapers
├── css/
│   ├── liquid-glass.css   # Complete material system
│   ├── theme.css          # Design tokens (colors, motion, radius)
│   ├── global.css         # Base styles + liquid-glass import
│   └── reset.css          # CSS reset
├── state/                 # Svelte 5 runes-based state
├── actions/               # Reusable Svelte actions (elevation, drag, focus)
├── helpers/               # Utilities (fade, spring, random)
└── configs/               # App/wallpaper/theme configs
```

---

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/ajmaleee/macos-web-liquid-glass.git
cd macos-web-liquid-glass

# Install (uses pnpm)
pnpm install

# Dev server with hot reload
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

---

## 🎮 Features Implemented

- **Dock** — Icon magnification with spring physics, running indicators, tooltips
- **Menu Bar** — Apple menu, app menus, Action Center with toggles
- **Window Management** — Drag, maximize, minimize, close with spring transitions
- **Calculator** — Full scientific calculator with glass buttons
- **Calendar** — Month view with today highlighting, navigation
- **VS Code** — Embedded StackBlitz editor in a glass window
- **App Store** — Placeholder with animated icon
- **Wallpapers** — Dynamic & standalone wallpapers with live preview
- **System Dialogs** — Update notifications, confirmations
- **Bootup Screen** — Apple logo with progress bar, startup chime
- **PWA Support** — Installable, offline-capable, auto-update

---

## 🎨 Design Philosophy

> *"When we align the interface to the way we think and move, something magical happens — it stops feeling like a computer and starts feeling like a seamless extension of us."* — Apple Design

This project follows Apple's **Fluid Interface** principles:
1. **Response** — Instant feedback on pointer-down, not release
2. **Direct Manipulation** — 1:1 tracking, respect grab offset
3. **Interruptibility** — Every animation grabbable, reversible mid-flight
4. **Springs over Timing** — Behavior-driven, not animation-driven
5. **Velocity Handoff** — Seamless drag-to-spring transition
6. **Momentum Projection** — Flicks land where physics dictates
7. **Spatial Consistency** — Enter/exit same path, anchor to source
8. **Rubber Banding** — Progressive resistance at edges
9. **Materials & Depth** — Translucency conveys hierarchy
10. **Reduced Motion** — Respects all three accessibility signals

---

## 📱 Browser Support

| Browser | Version | Liquid Glass Support |
|---------|---------|---------------------|
| Safari | 17+ | ✅ Full (native backdrop-filter) |
| Chrome | 110+ | ✅ Full |
| Firefox | 115+ | ✅ Full |
| Edge | 110+ | ✅ Full |

> **Note:** Firefox requires `layout.css.backdrop-filter.enabled = true` in `about:config` for full effects.

---

## 🤝 Contributing

We welcome contributions! Please read our [Contributing Guide](CONTRIBUTING.md) first.

```bash
# Fork → Branch → Commit → PR
git checkout -b feature/amazing-liquid-glass-thing
# Make your changes
pnpm lint && pnpm typecheck
git commit -m "feat: add amazing liquid glass thing"
git push origin feature/amazing-liquid-glass-thing
```

### Priority Areas
- [ ] More app implementations (Notes, Terminal, Finder)
- [ ] Gesture recognition (swipe between full-screen apps)
- [ ] Metal shader-based caustics (WebGPU)
- [ ] Spatial audio feedback (Web Audio API)
- [ ] VisionOS-style glass morphing

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 👨‍💻 Author

**ajmaleee__** — Built with obsession for detail and love for Apple's design craft.

- GitHub: [@ajmaleee](https://github.com/ajmaleee)
- Twitter: [@ajmaleee__](https://twitter.com/ajmaleee__)

---

## 🙏 Acknowledgments

- **Apple Design Team** — For the Liquid Glass design language and WWDC sessions that made this possible
- **PuruVJ** — Original macOS Web project that inspired this rewrite
- **Svelte Team** — For Svelte 5 runes and the best DX in frontend
- **Motion One / Framer Motion** — Spring animation reference implementations
- **@neodrag/svelte** — Smooth window dragging

---

<div align="center">
  <p style="color: #999; font-size: 0.9rem;">
    Made with ❤️ and too many `backdrop-filter` declarations
  </p>
  <p style="color: #999; font-size: 0.8rem;">
    This is a fan project. Not affiliated with Apple Inc.
  </p>
</div>