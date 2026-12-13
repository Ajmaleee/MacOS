/*!
 * liquid-glass.js — framework-free liquid glass (WebGL2 refraction + spring reactions).
 *
 * A compact re-implementation of the optics and motion documented from
 * https://github.com/bilalgursen/liquid-glass (MIT, © 2026 Bilal Abdullah Gürşen):
 *   - bezel refraction (Glisse's optics): the rim band bends what lies behind it
 *   - colour split (dispersion), frost (golden-spiral gaussian over mip levels), tint
 *   - rim line, inner shading, caustic, fresnel, bezel shine, drop shadow
 *   - press light: GLOW (brightens, keeps colour) + LIGHT (white at the press point)
 *   - springs: hover wobble (hoverX/hoverY), press, pull-like-gel, droplet melt, lens travel
 *   - ONE shared WebGL2 context; every glass gets its own 2D canvas copy; loop sleeps at rest
 *
 * It is NOT the React kit. For React 19 + Tailwind 4 projects copy ../kit verbatim instead.
 * Here the picture behind the glass is an element you hand in (image / canvas / video — e.g. a
 * launcher wallpaper), because a WebGL lens cannot read DOM pixels.
 *
 * Usage (classic script, works in any WebView):
 *   <script src="liquid-glass.js"></script>            → window.LiquidGlass
 *   const lg = LiquidGlass.create({ backdrop: document.querySelector('#wallpaper') })
 *   const g  = lg.attach(buttonEl, { material: 'clear' })
 *   lg.tabs(containerEl, { onChange: (value) => {} })
 * Bundlers / Node-style: const LiquidGlass = require('./liquid-glass.js')  (or `import LiquidGlass from`).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory()
  else root.LiquidGlass = factory()
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict'

  /* ───────────────────────── constants (from the kit's engine.ts) ───────────────────────── */
  var SPRINGS = {
    press: { omega: 16, zeta: 0.6 },
    hoverX: { omega: 17, zeta: 0.42 },
    hoverY: { omega: 12, zeta: 0.34 },
    dropletOut: { omega: 5, zeta: 0.72 },
    dropletIn: { omega: 13, zeta: 0.7 },
    slide: { omega: 14, zeta: 0.75 },
  }
  var PRESS_SCALE = 1.08
  var HOVER_GROW = 0.08
  var DESIGN_HEIGHT = 120
  var GLOW = { amount: 3.55, reach: 1.65, spread: 3, hold: 0.2, riseSpeed: 60, fadeSpeed: 5.5, small: { reach: 0.7, spread: 0.7, riseSpeed: 24 } }
  var LIGHT = { strength: 0.3, strengthDark: 0.16, size: 0.9, sizeMin: 36, sizeMax: 180, rise: { omega: 22, zeta: 0.8 }, fade: { omega: 12.5, zeta: 1 } }
  var PULL = {
    smallUntil: 72, smallReach: 4, smallReachPerPx: 0.15, reach: 3, reachPerPx: 0.04, reachMax: 10, resistance: 0.55,
    follow: { omega: 29, zeta: 1 }, release: { omega: 10.5, zeta: 0.58 },
    stretch: 0.5, smallStretchMax: 0.2, stretchMax: 0.12,
  }
  var TRAVEL = { w: 0.12, h: 0.35 }

  /* ───────────────────────── helpers ───────────────────────── */
  function clamp(v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.max(a, Math.min(b, v)) }
  function lerp(a, b, t) { return a + (b - a) * t }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
  function rubberBand(offset, limit, resistance) {
    resistance = resistance === undefined ? 0.55 : resistance
    if (!(limit > 0)) return 0
    return Math.sign(offset) * limit * (1 - 1 / ((Math.abs(offset) * resistance) / limit + 1))
  }
  /** Exact damped spring step. Returns true while still moving. */
  function stepSpring(s, target, cfg, dt) {
    var omega = cfg.omega, zeta = cfg.zeta, d = s.x - target
    if (zeta > 0.9995) {
      var b = s.v + omega * d, e = Math.exp(-omega * dt)
      s.x = target + (d + b * dt) * e
      s.v = (s.v - omega * b * dt) * e
    } else {
      var wd = omega * Math.sqrt(1 - zeta * zeta)
      var b2 = (s.v + zeta * omega * d) / wd
      var e2 = Math.exp(-zeta * omega * dt)
      var c = Math.cos(wd * dt), si = Math.sin(wd * dt)
      var x = (d * c + b2 * si) * e2
      s.x = target + x
      s.v = e2 * wd * (b2 * c - d * si) - zeta * omega * x
    }
    var k = Math.max(1, Math.abs(target))
    var settled = Math.abs(s.x - target) < 5e-4 * k && Math.abs(s.v) < 0.005 * k
    if (settled) { s.x = target; s.v = 0 }
    return !settled
  }
  function sp(x) { return { x: x || 0, v: 0 } }

  var _cctx
  /** Any CSS colour → [r,g,b,a] in 0..1 (uses a 1px canvas so oklch/color-mix/var() all resolve). */
  function resolveColor(css) {
    if (!_cctx) { var c = document.createElement('canvas'); c.width = c.height = 1; _cctx = c.getContext('2d', { willReadFrequently: true }) }
    _cctx.clearRect(0, 0, 1, 1)
    _cctx.fillStyle = '#000'
    _cctx.fillStyle = css
    _cctx.fillRect(0, 0, 1, 1)
    var d = _cctx.getImageData(0, 0, 1, 1).data
    var a = d[3] / 255
    // un-premultiply (getImageData already returns straight alpha in most browsers)
    return [d[0] / 255, d[1] / 255, d[2] / 255, a]
  }

  /* ───────────────────────── shaders ───────────────────────── */
  var VERT = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}'

  var FRAG = '#version 300 es\n' +
    'precision highp float;\n' +
    'uniform sampler2D uBack;\n' +
    'uniform vec2 uSize, uOrigin, uCenter, uHalf;\n' +
    'uniform float uDpr, uBodyX, uRadius, uBevel, uBend, uZoom, uSplit, uSigma, uBlurMix, uSharpLod, uTexPerPx;\n' +
    'uniform float uTintAmt, uSat, uClear, uRim, uShine, uInner, uCaustic, uFresnel, uUnit, uDark, uBorderW;\n' +
    'uniform vec3 uTint, uShadow;\n' +
    'uniform vec4 uMap, uDrop, uGlow, uLight, uBorder;\n' +
    'out vec4 o;\n' +
    'const vec3 LUM=vec3(0.2126,0.7152,0.0722);\n' +
    'float rr(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; }\n' +
    'float melt(float a,float b,float k){ float h=clamp(0.5+0.5*(a-b)/k,0.0,1.0); return mix(a,b,h)-k*h*(1.0-h); }\n' +
    'float shape(vec2 p){\n' +
    '  float body=rr(p-vec2(uBodyX,0.0),uHalf,min(uRadius,min(uHalf.x,uHalf.y)));\n' +
    '  if(uDrop.z>0.0){ float d=length(p-uDrop.xy)-uDrop.z; body=melt(d,body,max(uDrop.w,1e-3)); }\n' +
    '  return body;\n' +
    '}\n' +
    'vec3 back(vec2 c,float lod){ vec2 uv=(uOrigin+c)*uMap.xy+uMap.zw; return textureLod(uBack,uv,lod).rgb; }\n' +
    'vec3 frosted(vec2 c,float sigma){\n' +
    '  float lod=max(log2(sigma*0.8*uTexPerPx)-0.5,0.0);\n' +
    '  vec3 sum=vec3(0.0); float tot=0.0;\n' +
    '  for(int i=0;i<24;i++){\n' +
    '    float f=float(i)+0.5; float r=sqrt(f/24.0)*2.5*sigma; float a=f*2.39996323;\n' +
    '    float w=exp(-0.5*r*r/(sigma*sigma));\n' +
    '    sum+=back(c+r*vec2(cos(a),sin(a)),lod)*w; tot+=w;\n' +
    '  }\n' +
    '  return sum/tot;\n' +
    '}\n' +
    'void main(){\n' +
    '  vec2 c=vec2(gl_FragCoord.x, uSize.y*uDpr-gl_FragCoord.y)/uDpr;\n' +
    '  vec2 p=c-uCenter;\n' +
    '  float dist=shape(p);\n' +
    '  float aa=0.75;\n' +
    '  float mask=1.0-smoothstep(-aa,aa,dist);\n' +
    '  float ds=shape(p-vec2(0.0,uShadow.z));\n' +
    '  float sh=uShadow.x*exp(-max(ds,0.0)/max(uShadow.y*0.5,1e-3))*(1.0-mask);\n' +
    '  if(mask<=0.002){ o=vec4(0.0,0.0,0.0,sh); return; }\n' +
    // outward way (gradient of the distance field)
    '  float e=1.25;\n' +
    '  vec2 way=normalize(vec2(shape(p+vec2(e,0.0))-dist, shape(p+vec2(0.0,e))-dist)+1e-6);\n' +
    // bezel bend: look further in along the way in from the rim
    '  float t=clamp(-dist/uBevel,0.0,1.0);\n' +
    '  float pull=uBend*(1.0-sqrt((2.0-t)*t));\n' +
    '  vec2 mid=uCenter+vec2(uBodyX,0.0);\n' +
    '  vec2 base=mid+(p-vec2(uBodyX,0.0))/uZoom-way*pull;\n' +
    '  vec2 spread=way*pull*uSplit;\n' +
    '  float edgeAmt=1.0-smoothstep(0.0,uBevel*0.9,-dist);\n' +
    '  float lod=uSharpLod+edgeAmt*1.9;\n' +
    '  vec3 glass;\n' +
    '  if(uClear>0.5){\n' +
    '    if(dot(spread,spread)>0.04) glass=vec3(back(base+spread,lod).r, back(base,lod).g, back(base-spread,lod).b);\n' +
    '    else glass=back(base,lod);\n' +
    '    if(uSigma>0.0){ vec3 fr=frosted(base,uSigma); glass=mix(glass,fr,uBlurMix); }\n' +
    '    float L0=dot(glass,LUM); glass=mix(vec3(L0),glass,uSat);\n' +
    '    glass=mix(glass,uTint,uTintAmt);\n' +
    '  } else { glass=uTint; }\n' +
    // surface normal from the bevel height field (circular-arc profile)
    '  float slope=(1.0-t)/sqrt(max((2.0-t)*t,1e-3));\n' +
    '  vec3 normal=normalize(vec3(way*min(slope,12.0)*0.9,1.0));\n' +
    '  float fresnel=pow(clamp(1.0-normal.z,0.0,1.0),6.0);\n' +
    '  float up=clamp(-way.y,0.0,1.0), right=clamp(way.x,0.0,1.0), left=clamp(-way.x,0.0,1.0), down=clamp(way.y,0.0,1.0);\n' +
    // inner shading bands just inside the rim
    '  float bev=uBevel; float inner=uInner;\n' +
    '  float innerBand=smoothstep(bev*-0.19,bev*-0.024,dist);\n' +
    '  glass*=1.0-clamp(innerBand*(up+left*0.6+right*0.3+down*0.15)*inner*2.2,0.0,0.85);\n' +
    '  float deepBand=smoothstep(bev*-0.73,bev*-0.13,dist);\n' +
    '  glass*=1.0-clamp(deepBand*left*inner*2.0,0.0,0.85);\n' +
    '  float hx=(dist+bev*0.45)/(bev*0.26); float ring=exp(-hx*hx);\n' +
    '  glass*=1.0-clamp(ring*(right*0.9+up*0.5+left*0.4+down*0.3)*inner*1.5,0.0,0.85);\n' +
    // rim light (lit from the upper left, echoed lower right) + fresnel
    '  float rimW=max(1.1,1.0)*1.0;\n' +
    '  float rimLine=1.0-smoothstep(0.0,rimW*1.6,abs(dist+rimW*1.8));\n' +
    '  float ly=p.y; float fall=exp(-(ly/(30.0*uUnit))*(ly/(30.0*uUnit)));\n' +
    '  float studio=right*right*fall*0.9+down*down*0.2+left*left*0.55;\n' +
    '  float front=right;\n' +
    '  vec3 rimCol=vec3(1.0);\n' +
    '  glass+=rimCol*(rimLine*studio*uRim+fresnel*front*uFresnel*step(0.001,uRim));\n' +
    // bezel shine: 1.2px white line lit from the upper left and its echo
    '  if(uShine>0.0){\n' +
    '    float toLight=abs(way.x+way.y);\n' +
    '    float along=max(-dist,0.0)/(1.22*sqrt(max(1.0,toLight)));\n' +
    '    if(along<1.0) glass=mix(glass,vec3(1.0),uShine*pow(min(1.0,toLight),1.5)*(1.0-pow(along,1.5)));\n' +
    '  }\n' +
    // caustic: warm light inside the bottom edge
    '  float depth=clamp(1.0-sqrt((2.0-t)*t),0.0,1.0);\n' +
    '  glass+=vec3(1.0,0.92,0.86)*smoothstep(0.72,0.98,depth)*down*uCaustic;\n' +
    // GLOW: brighten what is there, keep its colour
    '  if(uGlow.w>0.0){\n' +
    '    float L=max(dot(glass,LUM),1e-4);\n' +
    '    float gd=length(c-uGlow.xy)/max(uGlow.z,1.0);\n' +
    '    float fl=exp(-2.0*gd*gd);\n' +
    '    glass*=pow(L,1.0/(1.0+uGlow.w*fl))/L;\n' +
    '  }\n' +
    // LIGHT: white at the press point, falling off evenly
    '  if(uLight.w>0.0){ float wht=uLight.w*max(1.0-length(c-uLight.xy)/max(uLight.z,1e-3),0.0); glass=mix(glass,vec3(1.0),min(wht,1.0)); }\n' +
    // border line just inside the edge
    '  if(uBorderW>0.0) glass=mix(glass,uBorder.rgb,smoothstep(-uBorderW-aa,-uBorderW+aa,dist)*uBorder.a);\n' +
    '  glass=clamp(glass,0.0,1.0);\n' +
    '  o=vec4(glass*mask, mask+sh);\n' +
    '}\n'

  /* ───────────────────────── engine (shared GL context) ───────────────────────── */
  function Engine(opts) {
    this.opts = opts || {}
    this.glasses = []
    this.running = false
    this.last = 0
    this.backDirty = true
    this.dark = opts.theme === 'dark' || (opts.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
    this.surface = resolveColor(opts.surface || (this.dark ? '#17181c' : '#dedfe2')).slice(0, 3)
    this.backdrop = opts.backdrop || null
    this.fit = opts.fit || 'cover'
    this.canvas = document.createElement('canvas')
    var gl = this.gl = this.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false })
    this.ok = !!gl
    if (!gl) return
    var self = this
    this.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.ok = false; self.glasses.forEach(function (g) { g.fallback() }) })
    this.prog = this._program(VERT, FRAG)
    this.vao = gl.createVertexArray()
    this.u = {}
    var n = gl.getProgramParameter(this.prog, gl.ACTIVE_UNIFORMS)
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(this.prog, i); this.u[info.name] = gl.getUniformLocation(this.prog, info.name) }
    this.tex = gl.createTexture()
    this._solid()
    var dirty = function () { self.markAll() }
    addEventListener('resize', dirty, { passive: true })
    addEventListener('scroll', dirty, { passive: true, capture: true })
    if (this.backdrop) this.setBackdrop(this.backdrop)
  }
  Engine.prototype._program = function (vs, fs) {
    var gl = this.gl
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    return p
  }
  Engine.prototype._solid = function () {
    var gl = this.gl, s = this.surface
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([s[0] * 255, s[1] * 255, s[2] * 255, 255]))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    this.texW = 1; this.texH = 1; this.hasBack = false
  }
  /** Set (or replace) the picture behind the glass: <img>, <canvas>, <video>, ImageBitmap. */
  Engine.prototype.setBackdrop = function (el) {
    this.backdrop = el
    this.upload()
    this.markAll()
  }
  Engine.prototype.upload = function () {
    var gl = this.gl, el = this.backdrop
    if (!gl || !el) return
    var w = el.naturalWidth || el.videoWidth || el.width, h = el.naturalHeight || el.videoHeight || el.height
    if (!w || !h) { this.hasBack = false; return }
    try {
      gl.bindTexture(gl.TEXTURE_2D, this.tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      this.texW = w; this.texH = h; this.hasBack = true
    } catch (err) {
      console.warn('[liquid-glass] backdrop could not become a texture (cross-origin image? set crossOrigin="anonymous"):', err)
      this._solid()
    }
  }
  /** Backdrop changed (canvas repainted, image swapped): re-upload and redraw every glass. */
  Engine.prototype.invalidateBackdrop = function () { this.upload(); this.markAll(); this.glasses.forEach(function (g) { g.updateTone() }) }
  Engine.prototype.markAll = function () { this.glasses.forEach(function (g) { g.dirty = true }); this.wake() }
  /** page px → uv mapping for the backdrop element, honouring object-fit (cover | contain | fill). */
  Engine.prototype.mapping = function () {
    var el = this.backdrop
    if (!this.hasBack || !el) return [0, 0, 0.5, 0.5, 1]
    var r = el.getBoundingClientRect(), nw = this.texW, nh = this.texH
    var s, dw, dh
    if (this.fit === 'fill') { dw = r.width; dh = r.height }
    else {
      s = (this.fit === 'contain' ? Math.min : Math.max)(r.width / nw, r.height / nh)
      dw = nw * s; dh = nh * s
    }
    var ox = r.left + (r.width - dw) / 2, oy = r.top + (r.height - dh) / 2
    // uv = (page - o) / d  =  page * (1/d) + (-o/d)
    return [1 / dw, 1 / dh, -ox / dw, -oy / dh, nw / dw]
  }
  Engine.prototype.wake = function () {
    if (this.running || !this.ok) return
    this.running = true
    this.last = 0
    var self = this
    requestAnimationFrame(function f(ts) { self.frame(ts, f) })
  }
  Engine.prototype.frame = function (ts, f) {
    var dt = this.last ? Math.min(0.05, (ts - this.last) / 1000) : 1 / 60
    this.last = ts
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    var busy = false
    var vid = this.backdrop && this.backdrop.tagName === 'VIDEO' && !this.backdrop.paused
    if (vid) { this.upload(); busy = true }
    if (this._drivers) {
      for (var d = this._drivers.length - 1; d >= 0; d--) {
        if (this._drivers[d](dt)) { busy = true; this.markAll() } else this._drivers.splice(d, 1)
      }
    }
    var m = this.mapping()
    for (var i = 0; i < this.glasses.length; i++) {
      var g = this.glasses[i]
      var moving = g.tick(dt, reduce)
      if (moving || g.dirty || vid) { g.draw(m); g.dirty = false }
      if (moving) busy = true
    }
    if (busy) requestAnimationFrame(function (t) { f(t, f) })
    else this.running = false
  }
  /** Run your own spring step on the engine's frame (never your own rAF). Return true while moving. */
  Engine.prototype.drive = function (step) { this._drivers = this._drivers || []; this._drivers.push(step); this.wake() }

  /* ───────────────────────── a glass surface ───────────────────────── */
  var STYLE_ID = 'liquid-glass-style'
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return
    var st = document.createElement('style'); st.id = STYLE_ID
    st.textContent =
      '[data-lg-host]{position:relative;isolation:isolate;-webkit-tap-highlight-color:transparent;touch-action:manipulation;will-change:transform}' +
      '[data-lg-host]>canvas.lg-canvas{position:absolute;z-index:-1;pointer-events:none;transform-origin:50% 50%}' +
      '[data-lg-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
      '[data-lg-ready][data-lg-tone=dark]{color:#fff}[data-lg-ready][data-lg-tone=light]{color:#111}' +
      '@media (prefers-reduced-motion:reduce){[data-lg-host]{transition:none}}'
    document.head.appendChild(st)
  }

  var PRESETS = {
    // tint = how much flat tint covers the bent backdrop; sigma = frost blur (css px); blurMix = share of frost over the sharp bend
    clear:  { tint: 0.07, sigma: 0, blurMix: 0, sat: 1.1, rim: 0.55, inner: 0.1, caustic: 0.08, shine: 0.3, shadow: [0.12, 34, 22], pad: 28 },
    frosted:{ tint: 0.32, sigma: 6, blurMix: 1, sat: 1.35, rim: 0.45, inner: 0.1, caustic: 0.05, shine: 0.25, shadow: [0.12, 34, 22], pad: 28 },
    card:   { tint: 0.62, sigma: 3, blurMix: 1, sat: 1.5, rim: 0.2, inner: 0.06, caustic: 0.0, shine: 0.0, shadow: [0.08, 40, 18], pad: 28, swell: false, press: false, pull: false },
    tinted: { rim: 0.55, inner: 0.1, caustic: 0.08, shine: 0.3, shadow: [0.12, 34, 22], pad: 28 },
  }

  function Glass(engine, host, o) {
    this.engine = engine; this.host = host; this.o = o
    this.preset = Object.assign({}, PRESETS[o.material] || PRESETS.clear, o)
    var p = this.preset
    this.swell = p.swell !== false; this.pressable = p.press !== false; this.pullable = p.pull !== false
    this.droplet = !!p.droplet; this.dropletT = sp(0); this.dropletTarget = 0
    this.pad = p.pad
    this.dirty = true
    // springs
    this.growX = sp(); this.growY = sp(); this.press = sp(); this.scaleSp = sp(1)
    this.pullX = sp(); this.pullY = sp(); this.pullTarget = { x: 0, y: 0 }; this.held = false; this.releasing = false
    this.glowL = sp(); this.glowHold = 0; this.glowPoint = { x: 0, y: 0 }; this.glowStack = 0
    this.lightL = sp(); this.lightPoint = { x: 0, y: 0 }
    this.travel = sp(); this.extraPad = p.extraPad || 0
    this.hover = false; this.down = false
    this.canvas = document.createElement('canvas'); this.canvas.className = 'lg-canvas'; this.canvas.setAttribute('aria-hidden', 'true')
    this.ctx = this.canvas.getContext('2d')
    host.setAttribute('data-lg-host', '')
    host.insertBefore(this.canvas, host.firstChild)
    // remember the host's own CSS colour before the glass takes over (tinted glass uses it)
    var bg = o.color || getComputedStyle(host).backgroundColor
    this.tintRgba = resolveColor(bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : (engine.dark ? '#ffffff' : '#ffffff'))
    this._bind()
    this.ro = new ResizeObserver(function () { this.dirty = true; engine.wake() }.bind(this)); this.ro.observe(host)
    this.ready = false
    this.dirty = true
    engine.wake()
  }
  Glass.prototype.fallback = function () { this.host.removeAttribute('data-lg-ready'); this.ready = false }
  Glass.prototype._bind = function () {
    var h = this.host, self = this, eng = this.engine
    function wake() { self.dirty = true; eng.wake() }
    h.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && self.swell) { self.hover = true; wake() } })
    h.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { self.hover = false; wake() } })
    h.addEventListener('pointerdown', function (e) {
      if (h.matches(':disabled,[aria-disabled=true]')) return
      var r = h.getBoundingClientRect()
      self.pressAt(e.clientX - r.left, e.clientY - r.top, e.clientX, e.clientY)
    })
    var up = function () { if (self.down) self.release() }
    addEventListener('pointerup', up); addEventListener('pointercancel', up)
    addEventListener('pointermove', function (e) { if (self.held && self.pullable) self._pullTo(e.clientX, e.clientY) })
    h.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { var r = h.getBoundingClientRect(); self.pressAt(r.width / 2, r.height / 2); } })
    h.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') self.release() })
  }
  Glass.prototype.pressAt = function (lx, ly, cx, cy) {
    if (!this.pressable) { this.lightPoint = { x: lx, y: ly }; this.lightOn = true; this.down = true; this.engine.wake(); return }
    this.down = true
    this.glowPoint = { x: lx, y: ly }; this.lightPoint = { x: lx, y: ly }
    this.glowHold = GLOW.hold; this.glowStack = Math.min(3, this.glowStack + 1)
    if (cx !== undefined && this.pullable) { this.held = true; this.releasing = false; this.pressClient = { x: cx, y: cy } }
    this.engine.wake(); this.dirty = true
  }
  Glass.prototype.release = function () {
    this.down = false
    if (this.held) { this.held = false; this.releasing = true; this.pullTarget = { x: 0, y: 0 } }
    this.engine.wake()
  }
  Glass.prototype._pullTo = function (cx, cy) {
    var w = this.host.offsetWidth, h = this.host.offsetHeight, long = Math.max(w, h)
    var dx = cx - this.pressClient.x, dy = cy - this.pressClient.y
    var small = long <= PULL.smallUntil
    var reach = small ? PULL.smallReach + PULL.smallReachPerPx * long : Math.min(PULL.reach + PULL.reachPerPx * long, PULL.reachMax)
    if (!small) { // larger glass moves only once the pointer is past its edge, by how far past
      var r = this.host.getBoundingClientRect()
      var ox = cx < r.left ? cx - r.left : cx > r.right ? cx - r.right : 0
      var oy = cy < r.top ? cy - r.top : cy > r.bottom ? cy - r.bottom : 0
      dx = ox; dy = oy
    }
    this.pullTarget = { x: rubberBand(dx, reach, PULL.resistance), y: rubberBand(dy, reach, PULL.resistance) }
    this.engine.wake()
  }
  /** Advance every spring; returns true while anything moves. */
  Glass.prototype.tick = function (dt, reduce) {
    var m = false, down = this.down, hov = this.hover
    if (reduce) { // freeze at targets
      this.growX.x = hov ? 1 : 0; this.growY.x = this.growX.x; this.scaleSp.x = 1; this.pullX.x = this.pullY.x = 0
      this.dropletT.x = this.dropletTarget; this.glowL.x = 0; this.lightL.x = 0; return false
    }
    if (this.swell) {
      m = stepSpring(this.growX, hov ? 1 : 0, SPRINGS.hoverX, dt) || m
      m = stepSpring(this.growY, hov ? 1 : 0, SPRINGS.hoverY, dt) || m
    }
    if (this.pressable) {
      m = stepSpring(this.press, down ? 1 : 0, SPRINGS.press, dt) || m
      m = stepSpring(this.scaleSp, down ? PRESS_SCALE : 1, SPRINGS.press, dt) || m
    }
    // pull (gel) — follows at `follow`, swings back at `release`
    var pc = this.releasing ? PULL.release : PULL.follow
    m = stepSpring(this.pullX, this.pullTarget.x, pc, dt) || m
    m = stepSpring(this.pullY, this.pullTarget.y, pc, dt) || m
    if (this.releasing && !m) this.releasing = false
    // glow: rises fast while pressed (and for `hold`), fades slowly
    if (this.glowHold > 0) this.glowHold -= dt
    var glowOn = down || this.glowHold > 0
    var small = this.host.offsetWidth / Math.max(1, this.host.offsetHeight) <= 2
    var gr = small ? GLOW.small.riseSpeed : GLOW.riseSpeed
    m = stepSpring(this.glowL, glowOn ? Math.min(1, 0.45 + 0.55 * (this.glowStack / 3) * 1.0 + (this.glowStack > 1 ? 0.0 : 0)) : 0,
      { omega: glowOn ? gr : GLOW.fadeSpeed, zeta: 1 }, dt) || m
    if (!glowOn && this.glowL.x < 0.003) this.glowStack = 0
    // light: rises with a little bounce, fades without
    m = stepSpring(this.lightL, down ? 1 : 0, down ? LIGHT.rise : LIGHT.fade, dt) || m
    // droplet
    if (this.droplet) m = stepSpring(this.dropletT, this.dropletTarget, this.dropletTarget > this.dropletT.x ? SPRINGS.dropletOut : SPRINGS.dropletIn, dt) || m
    // lens travel (tabs)
    if (this.lens) m = this.lens.tick(dt) || m
    // user drivers
    return m
  }
  Glass.prototype.setDroplet = function (state) { // 'apart' | 'merged'
    if (!this.droplet) return
    this.dropletTarget = state === 'apart' ? 1 : 0
    // the glass nods once as the droplet melts in
    if (state === 'merged') { this.growX.v += 24; this.growY.v += 20 }
    this.engine.wake()
  }
  Glass.prototype.pulse = function () { this.growX.v += 24; this.growY.v += 20; this.glowHold = GLOW.hold; this.glowStack = 1; this.glowPoint = { x: this.host.offsetWidth / 2, y: this.host.offsetHeight / 2 }; this.engine.wake() }
  Glass.prototype.invalidate = function () { this.dirty = true; this.engine.wake() }
  Glass.prototype.destroy = function () {
    this.ro.disconnect(); this.canvas.remove()
    this.host.removeAttribute('data-lg-ready'); this.host.removeAttribute('data-lg-host')
    var i = this.engine.glasses.indexOf(this); if (i >= 0) this.engine.glasses.splice(i, 1)
  }
  /** Pick light/dark text from what the glass sits on (once per backdrop change, not per frame). */
  Glass.prototype.updateTone = function () {
    var e = this.engine, el = e.backdrop
    if (!el || !e.hasBack) return
    try {
      var r = this.host.getBoundingClientRect(), b = el.getBoundingClientRect()
      var m = e.mapping(), nw = e.texW, nh = e.texH
      var sx = ((r.left * m[0] + m[2]) * nw), sy = ((r.top * m[1] + m[3]) * nh)
      var sw = r.width * m[0] * nw, sh = r.height * m[1] * nh
      var c = this._toneCanvas || (this._toneCanvas = document.createElement('canvas')); c.width = c.height = 8
      var x = c.getContext('2d', { willReadFrequently: true })
      x.drawImage(el, clamp(sx, 0, nw - 1), clamp(sy, 0, nh - 1), clamp(sw, 1, nw), clamp(sh, 1, nh), 0, 0, 8, 8)
      var d = x.getImageData(0, 0, 8, 8).data, s = 0
      for (var i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
      var lum = s / (64 * 255)
      var tinted = (this.preset.material === 'tinted')
      if (!tinted) this.host.setAttribute('data-lg-tone', lum > 0.62 - this.preset.tint * 0.2 ? 'light' : 'dark')
    } catch (err) { /* tainted canvas: leave the tone to CSS */ }
  }

  Glass.prototype.draw = function (map) {
    var e = this.engine, gl = e.gl, p = this.preset, host = this.host
    var w = host.offsetWidth, h = host.offsetHeight
    if (!w || !h) return
    var dpr = Math.min(window.devicePixelRatio || 1, 3)
    var lens = this.lens
    var travel = lens ? clamp(this.travel.x, 0, 1.4) : 0
    var extra = Math.ceil(h * TRAVEL.h) + (this.droplet ? Math.ceil(h * 0.1) : 0) + this.extraPad
    var pad = this.pad + extra
    var W = w + 2 * pad, H = h + 2 * pad
    // total scale of the host this frame (press + pull stretch) — the canvas undoes it
    var k = this.scaleSp.x
    var long = Math.max(w, h)
    var small = long <= PULL.smallUntil
    var smax = small ? PULL.smallStretchMax : PULL.stretchMax
    var ax = Math.min(smax, PULL.stretch * Math.abs(this.pullX.x) / w), ay = Math.min(smax, PULL.stretch * Math.abs(this.pullY.x === 0 ? 0 : this.pullY.x) / h)
    var sx = (1 + ax) / Math.sqrt(1 + ay), sy = (1 + ay) / Math.sqrt(1 + ax)
    var Sx = k * sx, Sy = k * sy
    host.style.transform = (this.pullX.x || this.pullY.x || k !== 1) ? 'translate(' + this.pullX.x.toFixed(2) + 'px,' + this.pullY.x.toFixed(2) + 'px) scale(' + Sx.toFixed(4) + ',' + Sy.toFixed(4) + ')' : ''
    this.canvas.style.left = this.canvas.style.top = -pad + 'px'
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px'
    this.canvas.style.transform = (Sx !== 1 || Sy !== 1) ? 'scale(' + (1 / Sx).toFixed(5) + ',' + (1 / Sy).toFixed(5) + ')' : ''
    var cw = Math.ceil(W * dpr), ch = Math.ceil(H * dpr)
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch }
    if (gl.canvas.width !== cw || gl.canvas.height !== ch) { gl.canvas.width = cw; gl.canvas.height = ch }
    gl.viewport(0, 0, cw, ch)
    // where the canvas sits on the page (host centre is the canvas centre)
    var r = host.getBoundingClientRect()
    var cxp = r.left + r.width / 2, cyp = r.top + r.height / 2
    var originX = cxp - W / 2, originY = cyp - H / 2
    // body geometry in canvas css px
    var unit = h / DESIGN_HEIGHT
    var pc = clamp(this.press.x, -0.12, 1.15)
    var grow = h * HOVER_GROW
    var hy = (h / 2) * Sy + grow * this.growY.x
    var hx = (w / 2) * Sx + grow * this.growX.x
    var bodyX = 0, dropR = 0, dropX = 0, dropK = 0
    if (this.droplet) {
      var t = clamp(this.dropletT.x, 0, 1.15), gap = h * 0.25
      var bodyHalf = lerp(w / 2, (w - h - gap) / 2, t) * Sx
      var shift = lerp(0, -(h + gap) / 2, t) * Sx
      hx = bodyHalf + grow * this.growX.x; bodyX = shift
      dropR = (h / 2) * Sy * 0.98; dropX = (w / 2 - h / 2) * Sx
      dropK = h * 0.34 * smooth(0, 0.15, t) * (1 - smooth(0.8, 1, t)) * Sy + 0.001
    }
    if (lens) { hx *= 1 + TRAVEL.w * travel; hy *= 1 + TRAVEL.h * travel }
    var radius = p.radius === undefined || p.radius === 'pill' ? 9999 : p.radius * (hy / (h / 2))
    // optics (bezel mode)
    var bevelPx = Math.min(0.3 * Math.min(w, h), 36) * (p.bevel || 1) * lerp(1, 1.2, clamp(pc))
    if (p.material === 'card') bevelPx = Math.min(0.12 * Math.min(w, h), 28)
    var bend = (p.refraction === undefined ? 2 : p.refraction) * 0.5 * bevelPx
    var split = 0.2 * (p.dispersion === undefined ? 0.6 : p.dispersion)
    var tint = p.material === 'tinted' ? this.tintRgba.slice(0, 3) : (e.dark ? [0.16, 0.16, 0.17] : [1, 1, 1])
    var tintAmt = p.material === 'tinted' ? 1 : (e.dark && p.material === 'card' ? 0.62 : p.tint) * (p.tintScale || 1)
    if (p.tintColor) tint = resolveColor(p.tintColor).slice(0, 3)
    var baseLod = Math.max(Math.log2(Math.max(map[4], 1e-6) / dpr), 0)
    var sharpLod = baseLod + (p.blurCenter === undefined ? 0.35 : p.blurCenter)
    var u = e.u
    gl.useProgram(e.prog); gl.bindVertexArray(e.vao)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.tex); gl.uniform1i(u.uBack, 0)
    gl.uniform2f(u.uSize, W, H); gl.uniform2f(u.uOrigin, originX, originY); gl.uniform2f(u.uCenter, W / 2, H / 2)
    gl.uniform2f(u.uHalf, hx, hy)
    gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uBodyX, bodyX); gl.uniform1f(u.uRadius, radius)
    gl.uniform1f(u.uBevel, Math.max(bevelPx, 2)); gl.uniform1f(u.uBend, bend); gl.uniform1f(u.uZoom, p.zoom || 1); gl.uniform1f(u.uSplit, split)
    gl.uniform1f(u.uSigma, p.sigma || 0); gl.uniform1f(u.uBlurMix, p.blurMix === undefined ? 1 : p.blurMix)
    gl.uniform1f(u.uSharpLod, sharpLod); gl.uniform1f(u.uTexPerPx, Math.max(map[4], 1e-4))
    gl.uniform1f(u.uTintAmt, tintAmt); gl.uniform1f(u.uSat, p.sat || 1); gl.uniform1f(u.uClear, p.material === 'tinted' ? 0 : 1)
    gl.uniform1f(u.uRim, p.rim * (p.material === 'tinted' ? 0.9 : 1)); gl.uniform1f(u.uShine, p.shine || 0); gl.uniform1f(u.uInner, p.inner)
    gl.uniform1f(u.uCaustic, p.caustic); gl.uniform1f(u.uFresnel, 0.5); gl.uniform1f(u.uUnit, unit); gl.uniform1f(u.uDark, e.dark ? 1 : 0)
    gl.uniform3f(u.uTint, tint[0], tint[1], tint[2])
    gl.uniform3f(u.uShadow, p.shadow[0] * lerp(0.55, 1, clamp(pc)) * (p.material === 'tinted' ? 1 : 1), p.shadow[1] * unit * lerp(0.6, 1, clamp(pc)), p.shadow[2] * unit * lerp(0.5, 1, clamp(pc)))
    gl.uniform4f(u.uMap, map[0], map[1], map[2], map[3])
    gl.uniform4f(u.uDrop, dropX + bodyX * 0, 0, dropR, dropK)
    // GLOW (buttons) — reach and amount follow the rise/fade spring
    var gsmall = (w / h) <= 2
    var gl_ = clamp(this.glowL.x, 0, 1.3)
    var reach = h * lerp(GLOW.reach, gsmall ? GLOW.small.reach : GLOW.reach, 1) + h * (gsmall ? GLOW.small.spread : GLOW.spread) * (1 - clamp(gl_)) * 0.4
    var gx = pad + this.glowPoint.x, gy = pad + this.glowPoint.y
    var glowAmt = (p.glow === false || p.material === 'card') ? 0 : GLOW.amount * gl_ * 0.5
    gl.uniform4f(u.uGlow, gx, gy, reach, glowAmt)
    // LIGHT — white at the press point
    var lr = clamp(LIGHT.size * Math.max(w, h), LIGHT.sizeMin, LIGHT.sizeMax)
    gl.uniform4f(u.uLight, pad + this.lightPoint.x, pad + this.lightPoint.y, lr, (e.dark ? LIGHT.strengthDark : LIGHT.strength) * clamp(this.lightL.x, 0, 1.2))
    var bc = e.dark ? [1, 1, 1] : [1, 1, 1]
    gl.uniform4f(u.uBorder, bc[0], bc[1], bc[2], e.dark ? 0.45 : (p.material === 'card' ? 0 : 0.0))
    gl.uniform1f(u.uBorderW, e.dark && p.material === 'card' ? 0.95 : 0)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.ctx.clearRect(0, 0, cw, ch)
    this.ctx.drawImage(gl.canvas, 0, 0)
    if (!this.ready) { this.ready = true; host.setAttribute('data-lg-ready', ''); this.updateTone() }
  }

  /* ───────────────────────── lens travel (tabs / segmented control) ───────────────────────── */
  function makeLens(glass, container) {
    var box = { x: sp(), y: sp(), w: sp(), h: sp() }
    var inited = false, tgt = null
    var L = {
      to: function (r, instant) { // r: {x,y,w,h} relative to container
        tgt = r
        if (!inited || instant) { box.x.x = r.x; box.y.x = r.y; box.w.x = r.w; box.h.x = r.h; inited = true }
        glass.engine.wake()
      },
      tick: function (dt) {
        if (!tgt) return false
        var m = false
        m = stepSpring(box.x, tgt.x, SPRINGS.slide, dt) || m
        m = stepSpring(box.y, tgt.y, SPRINGS.slide, dt) || m
        m = stepSpring(box.w, tgt.w, SPRINGS.slide, dt) || m
        m = stepSpring(box.h, tgt.h, SPRINGS.slide, dt) || m
        var speed = Math.abs(box.x.v) / Math.max(1, tgt.w)   // swell while it travels, settle when it lands
        m = stepSpring(glass.travel, clamp(speed * 1.1 + (m ? 0.35 : 0)), { omega: 18, zeta: 0.8 }, dt) || m
        var s = glass.host.style
        s.position = 'absolute'; s.left = box.x.x + 'px'; s.top = box.y.x + 'px'; s.width = box.w.x + 'px'; s.height = box.h.x + 'px'; s.margin = '0'
        return m
      },
    }
    return L
  }

  /* ───────────────────────── public API ───────────────────────── */
  function create(opts) {
    opts = opts || {}
    injectStyle()
    var engine = new Engine(opts)
    var api = {
      engine: engine,
      supported: engine.ok,
      /** Make `el` glass. Options: material 'clear'|'frosted'|'card'|'tinted', tint, color (tinted), radius ('pill'|px),
       *  refraction (2), bevel (1), dispersion (.6), sigma, blurMix, rim, shine, shadow [a,soft,off], swell, press, pull, droplet, glow. */
      attach: function (el, o) {
        if (!engine.ok) return { destroy: function () {}, setDroplet: function () {}, pulse: function () {}, invalidate: function () {} }
        var g = new Glass(engine, el, o || {})
        engine.glasses.push(g)
        return g
      },
      setBackdrop: function (el) { engine.setBackdrop(el) },
      invalidateBackdrop: function () { engine.invalidateBackdrop() },
      /** Segmented control whose selection travels as a glass lens. Items: [role=tab|radio|button][data-value]. */
      tabs: function (container, o) {
        o = o || {}
        container.style.position = container.style.position || 'relative'
        var lensEl = document.createElement('div')
        lensEl.setAttribute('aria-hidden', 'true'); lensEl.style.pointerEvents = 'none'; lensEl.style.zIndex = '0'
        container.insertBefore(lensEl, container.firstChild)
        var g = api.attach(lensEl, { material: 'clear', swell: false, press: false, pull: false, glow: false, tint: 0.14, radius: 'pill', extraPad: 14, refraction: 2.4, shine: 0.4 })
        var items = Array.prototype.slice.call(container.querySelectorAll('[data-value]'))
        var current = o.value || (items[0] && items[0].dataset.value)
        function place(instant) {
          var it = items.filter(function (i) { return i.dataset.value === current })[0]; if (!it) return
          var cr = container.getBoundingClientRect(), r = it.getBoundingClientRect()
          g.lens = g.lens || makeLens(g, container)
          g.lens.to({ x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height }, instant)
          items.forEach(function (i) { i.setAttribute('aria-selected', String(i === it)); i.style.position = 'relative'; i.style.zIndex = '1' })
        }
        items.forEach(function (i) { i.addEventListener('click', function () { current = i.dataset.value; place(false); o.onChange && o.onChange(current) }) })
        place(true)
        if (typeof ResizeObserver !== 'undefined') new ResizeObserver(function () { place(true) }).observe(container)
        return { select: function (v) { current = v; place(false) }, glass: g }
      },
      destroy: function () { engine.glasses.slice().forEach(function (g) { g.destroy() }) },
      theme: function (t) { engine.dark = t === 'dark'; engine.markAll() },
    }
    return api
  }

  return {
    create: create,
    LiquidGlass: { create: create },
    stepSpring: stepSpring, rubberBand: rubberBand, resolveColor: resolveColor,
    SPRINGS: SPRINGS, GLOW: GLOW, LIGHT: LIGHT, PULL: PULL,
  }
})
