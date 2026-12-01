"use client"

import * as React from "react"

/* Frosted Folder Lookbook (21st.dev): a translucent plastic document folder on a table. It turns
   toward the pointer, a sheen crosses the plastic and the clips catch the light. Hovering
   lifts the prints inside. Opening it pulls the binder clip off, swings the cover round its
   spine until it lands, and slides the prints out over the table; closing puts it all back.

   Adapted for the recruitment site:
   - several folders lie side by side on one table (stacked on phones); one opens at a time and its prints
     slide out onto the table underneath the row. step(), restState(), PAPER/STACK/SPREAD_R and the pose
     maths are the original; layoutFor() places N folders instead of one and pose() takes the folder's slot.
   - prints carry real content (any React node) instead of a photo, and are scaled down while in the folder.
   - every colour comes from the site theme (--ink, --surface, --bg, --muted, --on-color, --on-yellow, the
     folder's tint); edges are 2px ink with hard offset shadows, no blurred shadows.
   - each folder is a real <button> (Enter/Space), Esc closes, closed prints are inert. */

export type FolderSheet = {
  /** Accessible name of the print. */
  title: string
  content: React.ReactNode
}

export type LookbookFolder = {
  id: string
  /** Cover title. */
  title: string
  /** Label on the folder's tab, e.g. "Development · 4". */
  tab: string
  subtitle?: string
  line?: string
  footer?: string
  /** Liquid chrome wordmark at the bottom-right of the cover. Keep it short. */
  wordmark?: string
  /** Plastic colour, a CSS colour such as "var(--blue)". */
  tint: string
  /** The prints inside; the first four are used. */
  sheets: FolderSheet[]
}

export type FrostedFolderLookbookProps = {
  folders: LookbookFolder[]
  onOpenChange?: (openId: string | null) => void
  className?: string
}

// #region geometry
/* Pure layout and motion maths: no DOM. The scene is a flat lay seen from above, so nothing "falls":
   things slide on the table, swing on the spine and settle on springs. step() advances the springs,
   pose() turns their state into positions. */
const ASPECT = 0.75
const SPINE = 0.07
const TAB_H = 28
// shortcut: one fixed print height sized for the domain cards' content; raise it if a card gets more logos or chips.
const PRINT_H = 370
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/* Blank pages that stay in the folder: centre offset, size (fractions of the folder) and angle. */
const PAPER = [
  { dx: 0.05, dy: -0.04, w: 0.9, h: 0.955, r: -1.6 },
  { dx: 0.062, dy: 0.004, w: 0.94, h: 0.93, r: 1.1 },
  { dx: 0.055, dy: 0.036, w: 0.86, h: 0.96, r: -0.5 },
]
/* The prints on top of them: sideways offset (of the folder width) and angle of each in the stack. */
const STACK = [
  { dx: -0.02, r: -2.2 },
  { dx: 0.025, r: 1.4 },
  { dx: -0.01, r: -0.8 },
  { dx: 0.015, r: 0.6 },
]
const SPREAD_R = [-3, 1.6, -1.4, 2.8]

/* counts: prints per folder. Folders sit in a row (a column on phones); the table for the opened prints is
   underneath them, so the stage only grows when a folder is open. */
function layoutFor(W: number, counts: number[]) {
  const N = counts.length
  const compact = W < 700
  const g = compact ? 16 : W < 1100 ? 28 : 40
  const vp = compact ? 18 : 24
  const colW = compact ? W - g * 2 : (W - g * 2) / N
  const fw = Math.round(Math.min(compact ? 230 : 210, colW * (compact ? 0.62 : 0.64)))
  const fh = Math.round(fw / ASPECT)
  const rowGap = 40
  const gap = 16
  // prints keep one size on the table; inside a folder they are scaled down to fit it
  const cols = compact ? 1 : W >= 900 ? Math.max(1, ...counts) : 2
  // a turned print is wider than its box: keep the turned corners inside the gutter too
  const turn = compact ? 0 : Math.sin((3 * Math.PI) / 180) * 0.75
  const pw = Math.floor(Math.min((W - g * 2 - gap * (cols - 1)) / (cols + turn * 2), compact ? 400 : 300))
  const ph = PRINT_H
  const inside = Math.min(1, (fw * 0.82) / pw, (fh * 0.86) / ph)
  const bcW = fw * (compact ? 0.24 : 0.27)
  const slots = counts.map((n, k) => {
    const x = compact ? W / 2 - fw / 2 : g + colW * (k + 0.5) - fw / 2
    const y = vp + TAB_H + (compact ? k * (fh + TAB_H + rowGap) : 0)
    // binder clip: where its jaw sits on the folder edge, and where it comes to rest on the table once pulled off
    const jaw = { x: x + fw - (bcW * 8) / 120, y: y + fh * 0.415 }
    const rest = compact ? { x: x + fw * 0.75, y: y + fh + 18, r: -16 } : { x: x + fw * 0.8, y: y + fh + 20, r: 18 }
    const via = { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 }
    return { x, y, n, jaw, rest, via }
  })
  const foldersBottom = slots[N - 1].y + fh + 6
  const tableTop = foldersBottom + 44
  const rowsOf = (n: number) => Math.ceil(Math.max(1, n) / cols)
  const cards = counts.map((n) => {
    const out = []
    for (let i = 0; i < n; i++) {
      const c = i % cols
      const r = Math.floor(i / cols)
      const inRow = Math.min(cols, n - r * cols)
      out.push({
        x: W / 2 + (c - (inRow - 1) / 2) * (pw + gap),
        y: tableTop + r * (ph + gap) + ph / 2,
        r: compact ? 0 : SPREAD_R[i % 4],
      })
    }
    return out
  })
  const closedH = foldersBottom + vp
  const openH = (n: number) => tableTop + rowsOf(n) * (ph + gap) - gap + vp + 6
  return { W, compact, fw, fh, pw, ph, inside, bcW, slots, cards, closedH, openH }
}

type Layout = ReturnType<typeof layoutFor>
type Motion = { cover: number; vc: number; clip: number; vk: number; prints: number[]; vp: number[] }

function restState(n: number, open: boolean): Motion {
  const v = open ? 1 : 0
  return { cover: v, vc: 0, clip: v, vk: 0, prints: Array.from({ length: n }, () => v), vp: Array.from({ length: n }, () => 0) }
}

/* Advance the springs by ms. Order comes from conditions, not from a clock:
   opening: the clip comes off, then the cover swings and lands, then prints leave from the top of the stack;
   closing: prints go home from the bottom of the stack, then the cover swings shut, then the clip goes back on.
   Returns true once everything is at rest. */
function step(S: Motion, open: boolean, ms: number) {
  const n = S.prints.length
  let left = Math.min(ms, 100) / 1000
  while (left > 1e-6) {
    const dt = Math.min(left, 0.008)
    left -= dt
    // clip: critically damped slide
    const clipTo = open || S.cover > 0.02 ? 1 : 0
    S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt
    S.clip += S.vk * dt
    // cover: swings on the spine toward a point just past the table, so it lands with speed and bounces once or twice
    let home = true
    for (let i = 0; i < n; i++) if (S.prints[i] > 0.06) home = false
    const coverTo = open ? (S.clip > 0.4 || S.cover > 0.001 ? 1.07 : -0.07) : home ? -0.07 : 1.07
    S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt
    S.cover += S.vc * dt
    if (S.cover > 1) {
      S.cover = 1
      S.vc = S.vc > 0.3 ? -S.vc * 0.3 : 0
    } else if (S.cover < 0) {
      S.cover = 0
      S.vc = S.vc < -0.3 ? -S.vc * 0.24 : 0
    }
    // prints: each waits for its neighbour to get going, then slides out on a slightly springy pull
    for (let i = 0; i < n; i++) {
      const p = S.prints[i]
      const to = open
        ? (S.cover > 0.56 && (i === n - 1 || S.prints[i + 1] > 0.2)) || p > 0.02
          ? 1
          : 0
        : i === 0 || S.prints[i - 1] < 0.8 || p < 0.98
          ? 0
          : 1
      S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt
      S.prints[i] = p + S.vp[i] * dt
    }
  }
  const goal = open ? 1 : 0
  let still = Math.abs(S.clip - goal) < 0.002 && Math.abs(S.vk) < 0.02 && S.cover === goal && S.vc === 0
  for (let i = 0; i < n; i++) if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) still = false
  if (still) {
    S.clip = goal
    S.vk = 0
    for (let i = 0; i < n; i++) {
      S.prints[i] = goal
      S.vp[i] = 0
    }
  }
  return still
}

/* k: which folder. lift: 0..1, how far a hover has raised the prints inside the closed folder. */
function pose(L: Layout, k: number, S: Motion, lift: number) {
  const f = L.slots[k]
  const angle = clamp01(S.cover) * 180
  const cos = Math.cos((angle * Math.PI) / 180)
  // the camera keeps the whole folder centred on its slot as the cover unfolds to the left; on phones the back cover stays put
  const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos)
  const bx = f.x + L.fw / 2 - (leftEdge + L.fw) / 2
  const by = f.y
  const ih = L.ph * L.inside
  const prints = []
  for (let i = 0; i < f.n; i++) {
    const s = STACK[i % 4]
    const p = S.prints[i]
    const pc = clamp01(p)
    const hx = bx + L.fw * (0.535 + s.dx)
    const hy = by + L.fh * (0.04 + i * 0.012) + ih / 2 - lift * (1 - clamp01(S.cover * 6)) * (0.06 + 0.012 * i) * L.fh
    const c = L.cards[k][i]
    // a sliding print swings a little against its direction of travel and straightens as it stops
    const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1)
    prints.push({
      x: hx + (c.x - hx) * p,
      y: hy + (c.y - hy) * p,
      r: s.r + (c.r - s.r) * p + swing * Math.sin(pc * Math.PI),
      scale: L.inside + (1 - L.inside) * pc,
      p,
    })
  }
  // clip: along a curve from the jaw position to its resting place, turning as it goes
  const u = Math.max(0, Math.min(1.02, S.clip))
  const jx = (1 - u) * (1 - u) * f.jaw.x + 2 * (1 - u) * u * f.via.x + u * u * f.rest.x
  const jy = (1 - u) * (1 - u) * f.jaw.y + 2 * (1 - u) * u * f.via.y + u * u * f.rest.y
  return {
    bx,
    by,
    angle,
    // the cover is edge-on at 90deg: its printed face and the print order change there, where neither shows
    front: angle < 90,
    // glare as the plastic swings through the light
    flash: Math.sin((angle * Math.PI) / 180) * 0.2,
    clip: { x: jx, y: jy, r: f.rest.r * u },
    prints,
  }
}
// #endregion

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")"

const MONO = "'JetBrains Mono',ui-monospace,monospace"
const DISPLAY = "Outfit,'Segoe UI',system-ui,sans-serif"

const CSS =
  // the table: a site card (2px ink, 24px radius, hard shadow) on the page's grid paper
  ".ffl-root{position:relative;overflow:hidden;width:100%;height:340px;border:2px solid var(--ink);border-radius:24px;background-color:var(--bg);background-image:linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(to bottom,var(--grid) 1px,transparent 1px);background-size:36px 36px;box-shadow:0 6px 0 var(--ink);color:var(--ink);isolation:isolate;transition:height .55s cubic-bezier(.2,.8,.2,1)}" +
  "@media (max-width:739px){.ffl-root{height:1010px}}" +
  ".ffl-rig{position:absolute;inset:0;perspective:1900px}" +
  ".ffl-shell{position:absolute;left:0;top:0;perspective:2600px;-webkit-tap-highlight-color:transparent}" +
  ".ffl-tabtop{position:absolute;z-index:0;bottom:100%;left:6%;margin-bottom:-2px;padding:6px 12px 5px;border:2px solid var(--ink);border-bottom:0;border-radius:10px 10px 0 0;background:var(--ffl-tint);color:var(--on-yellow);font:500 .66rem/1 " + MONO + ";letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}" +
  ".ffl-back{position:absolute;inset:0;z-index:1;border:2px solid var(--ink);border-radius:4px 20px 20px 4px;background:color-mix(in srgb,var(--ffl-tint) 32%,var(--surface));box-shadow:0 6px 0 var(--ink)}" +
  ".ffl-paper{position:absolute;z-index:1;border:1.5px solid var(--ink);border-radius:6px;background:var(--surface)}" +
  ".ffl-ruled:after{content:'';position:absolute;inset:9% 11% 12%;background:repeating-linear-gradient(180deg,transparent 0 3.2%,color-mix(in srgb,var(--ink) 12%,transparent) 3.2% 3.5%)}" +
  ".ffl-sheet{position:absolute;left:0;top:0;z-index:2}" +
  ".ffl-in{position:absolute;inset:0;display:flex;flex-direction:column;padding:14px;overflow:hidden;border:2px solid var(--ink);border-radius:20px;background:color-mix(in srgb,var(--ffl-tint) 12%,var(--surface));box-shadow:0 4px 0 var(--ink);transition:transform .38s cubic-bezier(.2,.8,.2,1),box-shadow .38s}" +
  ".ffl-sheet.is-out:hover .ffl-in,.ffl-sheet.is-out:focus-within .ffl-in{transform:translateY(-6px);box-shadow:0 10px 0 var(--ink)}" +
  // frosted plastic: the tint over whatever lies under it, blurred
  ".ffl-cover{position:absolute;z-index:3;top:0;bottom:0;right:0;border:2px solid var(--ink);border-left:0;border-radius:2px 20px 20px 2px;" +
  "background:linear-gradient(90deg,color-mix(in srgb,var(--ffl-tint) 30%,transparent),transparent 9%,transparent 93%,color-mix(in srgb,var(--ffl-tint) 26%,transparent))," +
  "linear-gradient(180deg,color-mix(in srgb,var(--ffl-tint) 62%,transparent),color-mix(in srgb,var(--ffl-tint) 34%,transparent) 30%,color-mix(in srgb,var(--ffl-tint) 26%,transparent) 70%,color-mix(in srgb,var(--ffl-tint) 48%,transparent));" +
  "-webkit-backdrop-filter:blur(7px) saturate(1.15);backdrop-filter:blur(7px) saturate(1.15);box-shadow:inset 0 0 26px color-mix(in srgb,var(--ffl-tint) 30%,transparent)}" +
  ".ffl-cover:before{content:'';position:absolute;inset:0;border-radius:inherit;background-image:" + "NOISE_URL" + ";opacity:.11;mix-blend-mode:overlay;pointer-events:none}" +
  ".ffl-sheen{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(100deg,transparent 22%,color-mix(in srgb,var(--on-color) calc(var(--ffl-fl) * 100%),transparent) 50%,transparent 78%),radial-gradient(60% 46% at var(--ffl-lx) var(--ffl-ly),color-mix(in srgb,var(--on-color) 30%,transparent),color-mix(in srgb,var(--on-color) 6%,transparent) 46%,transparent 70%)}" +
  ".ffl-face{position:absolute;inset:0}" +
  ".ffl-head{position:absolute;left:12%;right:8%;top:14%;display:grid;row-gap:.55em;font-size:var(--ffl-s);line-height:1.2;color:var(--ink)}" +
  ".ffl-title{margin:0 0 .15em;font:700 var(--ffl-t)/1.02 " + DISPLAY + ";letter-spacing:-.035em;color:var(--ink)}" +
  ".ffl-head p{margin:0}" +
  ".ffl-line{font-family:" + MONO + ";font-size:.9em;letter-spacing:.08em;text-transform:uppercase}" +
  ".ffl-foot{position:absolute;left:12%;right:8%;bottom:5%;display:flex;align-items:center;justify-content:space-between;gap:6%}" +
  ".ffl-foot p{margin:0;flex:none;font:500 var(--ffl-s)/1 " + MONO + ";letter-spacing:.08em;text-transform:uppercase;color:var(--ink)}" +
  ".ffl-mark{flex:0 1 50%;min-width:0;height:auto;display:block;overflow:visible}" +
  ".ffl-spine{position:absolute;z-index:4;left:0;top:0;bottom:0;border:2px solid var(--ink);border-radius:4px 0 0 4px;pointer-events:none;background:linear-gradient(90deg,color-mix(in srgb,var(--on-color) 80%,var(--ffl-tint)),color-mix(in srgb,var(--ffl-tint) 55%,var(--on-color)) 30%,color-mix(in srgb,var(--on-color) 70%,var(--ffl-tint)) 34%,color-mix(in srgb,var(--ffl-tint) 75%,var(--on-color)) 70%,var(--ffl-tint))}" +
  ".ffl-pclip{position:absolute;left:5.6%;overflow:visible;pointer-events:none;filter:drop-shadow(0 2px 0 var(--ink))}" +
  ".ffl-bclip{position:absolute;z-index:9;left:0;top:0;overflow:visible;pointer-events:none;filter:drop-shadow(0 3px 0 var(--ink))}" +
  // the whole folder is the button; opened prints sit above it so they stay clickable
  ".ffl-hit{position:absolute;inset:0;z-index:5;margin:0;padding:0;border:0;border-radius:20px;background:none;cursor:pointer}" +
  "@media (prefers-reduced-motion:reduce){.ffl-root,.ffl-in{transition:none}.ffl-sheet.is-out:hover .ffl-in{transform:none}}"

const STYLE = CSS.replace("NOISE_URL", NOISE)

type Parts = {
  shell: HTMLDivElement | null
  cover: HTMLDivElement | null
  face: HTMLDivElement | null
  bclip: SVGSVGElement | null
  grad: SVGLinearGradientElement | null
  light: SVGFEDistantLightElement | null
  gloss: SVGRectElement | null
  hit: HTMLButtonElement | null
  sheets: (HTMLDivElement | null)[]
}

export function FrostedFolderLookbook({ folders, onOpenChange, className }: FrostedFolderLookbookProps) {
  const counts = React.useMemo(() => folders.map((f) => Math.min(4, f.sheets.length)), [folders])
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const [open, setOpen] = React.useState(-1)
  const [L, setL] = React.useState(null as Layout | null)

  const rootRef = React.useRef(null as HTMLDivElement | null)
  const parts = React.useRef([] as Parts[])
  const part = (k: number) =>
    (parts.current[k] ??= { shell: null, cover: null, face: null, bclip: null, grad: null, light: null, gloss: null, hit: null, sheets: [] })
  const m = React.useRef({
    L: null as Layout | null, S: counts.map((n) => restState(n, false)), open: -1, raf: 0, last: 0, reduced: false,
    mx: 0, my: 0, tx: 0, ty: 0, vx: 0, vy: 0,
    hover: counts.map(() => 0), lift: counts.map(() => 0), vl: counts.map(() => 0),
  })

  const paint = React.useCallback(() => {
    const s = m.current
    const lay = s.L
    const root = rootRef.current
    if (!lay || !root) return
    let need = lay.closedH
    for (let k = 0; k < lay.slots.length; k++) {
      const el = parts.current[k]
      if (!el || !el.shell || !el.cover) continue
      const f = lay.slots[k]
      const P = pose(lay, k, s.S[k], s.lift[k])
      const out = k === s.open || P.prints.some((q) => q.p > 0.01)
      if (out) need = Math.max(need, lay.openH(f.n))
      const amp = 10 - 7.5 * (P.angle / 180)
      const shell = el.shell
      // a folder with prints out lies over its neighbours, so the prints can cross them
      shell.style.zIndex = out ? "2" : "1"
      shell.style.transformOrigin = (f.x + lay.fw / 2 - P.bx).toFixed(1) + "px " + (lay.fh / 2).toFixed(1) + "px"
      shell.style.transform =
        "translate3d(" + P.bx.toFixed(2) + "px," + P.by.toFixed(2) + "px,0) rotateX(" + (-s.ty * amp).toFixed(3) + "deg) rotateY(" + (s.tx * amp).toFixed(3) + "deg)"
      shell.style.setProperty("--ffl-lx", (50 + s.tx * 40).toFixed(1) + "%")
      shell.style.setProperty("--ffl-ly", (38 + s.ty * 34).toFixed(1) + "%")
      shell.style.setProperty("--ffl-fl", P.flash.toFixed(3))
      el.cover.style.transform = "rotateY(" + (-P.angle).toFixed(2) + "deg)"
      if (el.face) el.face.style.opacity = P.front ? "1" : "0"
      for (let i = 0; i < P.prints.length; i++) {
        const sh = el.sheets[i]
        if (!sh) continue
        const q = P.prints[i]
        // inside the folder the prints sit deeper than the cover, so they slide a little against it as it tilts
        const deep = (1 - clamp01(q.p)) * lay.fw * 0.007 * (1 + i * 0.2)
        sh.style.transform =
          "translate3d(" + (q.x - lay.pw / 2 - P.bx - s.tx * deep).toFixed(2) + "px," + (q.y - lay.ph / 2 - P.by - s.ty * deep).toFixed(2) + "px,0) rotate(" + q.r.toFixed(3) + "deg) scale(" + q.scale.toFixed(4) + ")"
        sh.style.zIndex = P.front ? "2" : "6"
      }
      // the clip lies on the table, not on the folder: take the folder's own travel back out
      if (el.bclip) el.bclip.style.transform = "translate3d(" + (P.clip.x - f.jaw.x - (P.bx - f.x)).toFixed(2) + "px," + (P.clip.y - f.jaw.y).toFixed(2) + "px,0) rotate(" + P.clip.r.toFixed(2) + "deg)"
      // the metal follows the light
      if (el.grad) el.grad.setAttribute("gradientTransform", "rotate(" + (18 + s.tx * 50 + s.ty * 24).toFixed(1) + " .5 .5)")
      if (el.light) el.light.setAttribute("azimuth", (235 + s.tx * 70).toFixed(1))
      if (el.gloss) el.gloss.setAttribute("x", (86 + s.tx * 9).toFixed(1))
    }
    // the table grows while prints are out and shrinks once they are home
    root.style.height = need + "px"
  }, [])

  const kick = React.useCallback(() => {
    const s = m.current
    if (s.raf) return
    s.last = 0
    const tick = () => {
      const now = performance.now()
      const dt = s.last ? Math.min(100, now - s.last) : 16
      s.last = now
      let still = true
      if (s.reduced) {
        s.S = s.S.map((S, k) => restState(S.prints.length, s.open === k))
        s.tx = s.ty = s.vx = s.vy = 0
        s.lift = s.lift.map(() => 0)
        s.vl = s.vl.map(() => 0)
      } else {
        for (let k = 0; k < s.S.length; k++) if (!step(s.S[k], s.open === k, dt)) still = false
        // tilt and lift ride on springs too, so the folders have some weight when the pointer moves
        let left = dt / 1000
        while (left > 1e-6) {
          const h = Math.min(left, 0.008)
          left -= h
          s.vx += ((s.mx - s.tx) * 70 - s.vx * 11.5) * h
          s.tx += s.vx * h
          s.vy += ((s.my - s.ty) * 70 - s.vy * 11.5) * h
          s.ty += s.vy * h
          for (let k = 0; k < s.lift.length; k++) {
            s.vl[k] += ((s.hover[k] - s.lift[k]) * 150 - s.vl[k] * 14) * h
            s.lift[k] += s.vl[k] * h
          }
        }
        if (Math.abs(s.mx - s.tx) > 0.002 || Math.abs(s.my - s.ty) > 0.002 || Math.abs(s.vx) > 0.01 || Math.abs(s.vy) > 0.01) still = false
        for (let k = 0; k < s.lift.length; k++) if (Math.abs(s.hover[k] - s.lift[k]) > 0.003 || Math.abs(s.vl[k]) > 0.01) still = false
      }
      paint()
      s.raf = still ? 0 : requestAnimationFrame(tick)
    }
    s.raf = requestAnimationFrame(tick)
  }, [paint])

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const s = m.current
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    s.reduced = mq.matches
    const onMq = () => {
      s.reduced = mq.matches
      kick()
    }
    mq.addEventListener("change", onMq)
    // only the width drives the layout; the height is ours (paint sets it)
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width
      if (w < 10 || (s.L && s.L.W === w)) return
      const lay = layoutFor(w, counts)
      s.L = lay
      setL(lay)
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      mq.removeEventListener("change", onMq)
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [counts, kick])

  React.useLayoutEffect(() => {
    paint()
  }, [L, paint])

  const setOpenTo = React.useCallback(
    (to: number) => {
      const s = m.current
      if (to === s.open) return
      s.open = to
      if (to >= 0) s.hover[to] = 0
      setOpen(to)
      if (onOpenChange) onOpenChange(to >= 0 ? folders[to].id : null)
      kick()
    },
    [kick, onOpenChange, folders],
  )

  // Escape closes it wherever the focus is, and hands focus back to that folder
  React.useEffect(() => {
    if (open < 0) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      parts.current[open]?.hit?.focus()
      setOpenTo(-1)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, setOpenTo])

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = m.current
    if (e.pointerType !== "mouse" || s.reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    s.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    // the folders sit in the top band: measure vertical tilt against that band, not the whole (possibly tall) table
    const band = s.L ? s.L.closedH : r.height
    s.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / band) * 2 - 1))
    kick()
  }
  const onPointerLeave = () => {
    const s = m.current
    s.mx = s.my = 0
    s.hover = s.hover.map(() => 0)
    kick()
  }
  const onHover = (k: number, v: number) => (e: React.PointerEvent) => {
    const s = m.current
    if (e.pointerType !== "mouse" || s.reduced) return
    s.hover[k] = s.open === k ? 0 : v
    kick()
  }

  const fw = L ? L.fw : 0
  const fh = L ? L.fh : 0
  const vars = {
    "--ffl-t": (L ? Math.max(15, Math.min(24, fw * 0.11)) : 18).toFixed(2) + "px",
    "--ffl-s": (L ? Math.max(9, Math.min(12, fw * 0.055)) : 10).toFixed(2) + "px",
    "--ffl-lx": "50%",
    "--ffl-ly": "38%",
    "--ffl-fl": "0",
  } as React.CSSProperties
  const pcH = fh * 0.17
  const bcW = L ? L.bcW : 0

  return (
    <div
      ref={rootRef}
      className={"ffl-root" + (className ? " " + className : "")}
      style={vars}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      <div className="ffl-rig" style={{ visibility: L ? "visible" : "hidden" }}>
        {folders.map((folder, k) => {
          const isOpen = open === k
          const id = uid + k
          return (
            <div
              key={folder.id}
              ref={(el) => {
                part(k).shell = el
              }}
              className="ffl-shell"
              style={{ width: fw, height: fh, "--ffl-tint": folder.tint } as React.CSSProperties}
              onPointerEnter={onHover(k, 1)}
              onPointerLeave={onHover(k, 0)}
            >
              {/* first in the folder so Tab goes from the folder straight into its opened prints */}
              <button
                ref={(el) => {
                  part(k).hit = el
                }}
                type="button"
                className="ffl-hit"
                aria-expanded={isOpen}
                aria-label={folder.title + " folder, " + folder.sheets.length + " domains"}
                onClick={() => setOpenTo(isOpen ? -1 : k)}
              />
              <span className="ffl-tabtop" aria-hidden="true">{folder.tab}</span>
              <div className="ffl-back" aria-hidden="true" />
              {PAPER.map((p, i) => (
                <div
                  key={i}
                  className={"ffl-paper" + (i === PAPER.length - 1 ? " ffl-ruled" : "")}
                  aria-hidden="true"
                  style={{
                    left: ((0.5 + p.dx - p.w / 2) * 100).toFixed(2) + "%",
                    top: ((0.5 + p.dy - p.h / 2) * 100).toFixed(2) + "%",
                    width: (p.w * 100).toFixed(2) + "%",
                    height: (p.h * 100).toFixed(2) + "%",
                    transform: "rotate(" + p.r + "deg)",
                  }}
                />
              ))}
              {folder.sheets.slice(0, 4).map((sh, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    part(k).sheets[i] = el
                  }}
                  className={"ffl-sheet" + (isOpen ? " is-out" : "")}
                  style={{ width: L ? L.pw : 0, height: L ? L.ph : 0 }}
                  role="group"
                  aria-label={sh.title}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                >
                  <div className="ffl-in">{sh.content}</div>
                </div>
              ))}
              <div
                ref={(el) => {
                  part(k).cover = el
                }}
                className="ffl-cover"
                style={{ left: SPINE * 100 + "%", transformOrigin: "0 50%" }}
              >
                <div className="ffl-sheen" aria-hidden="true" />
                <div
                  ref={(el) => {
                    part(k).face = el
                  }}
                  className="ffl-face"
                  aria-hidden="true"
                >
                  <div className="ffl-head">
                    <p className="ffl-title">{folder.title}</p>
                    {folder.subtitle ? <p>{folder.subtitle}</p> : null}
                    {folder.line ? <p className="ffl-line">{folder.line}</p> : null}
                  </div>
                  <div className="ffl-foot">
                    {folder.footer ? <p>{folder.footer}</p> : <span />}
                    {folder.wordmark ? (
                      <svg className="ffl-mark" viewBox="0 0 300 84">
                        <defs>
                          <linearGradient id={id + "c"} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" style={{ stopColor: "var(--on-color)" }} />
                            <stop offset=".42" style={{ stopColor: "var(--muted)" }} />
                            <stop offset=".56" style={{ stopColor: "var(--on-color)" }} />
                            <stop offset="1" style={{ stopColor: "var(--ink)" }} />
                          </linearGradient>
                          <filter id={id + "f"} x="-8%" y="-30%" width="116%" height="160%" colorInterpolationFilters="sRGB">
                            <feTurbulence type="fractalNoise" baseFrequency="0.016 0.03" numOctaves="2" seed="4" result="n" />
                            <feDisplacementMap in="SourceGraphic" in2="n" scale="24" xChannelSelector="R" yChannelSelector="G" result="d" />
                            <feGaussianBlur in="d" stdDeviation="1.5" result="b" />
                            <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" result="goo" />
                            <feGaussianBlur in="goo" stdDeviation="1.6" result="h" />
                            <feSpecularLighting in="h" surfaceScale="4" specularConstant="1.25" specularExponent="18" style={{ lightingColor: "var(--on-color)" }} result="s">
                              <feDistantLight
                                ref={(el) => {
                                  part(k).light = el
                                }}
                                azimuth="235"
                                elevation="44"
                              />
                            </feSpecularLighting>
                            <feComposite in="s" in2="goo" operator="in" result="sp" />
                            <feComposite in="goo" in2="sp" operator="arithmetic" k1="0" k2="0.78" k3="0.7" k4="0" />
                          </filter>
                        </defs>
                        <text
                          x="150" y="60" textAnchor="middle" textLength="270" lengthAdjust="spacingAndGlyphs"
                          fontFamily="Outfit,'Arial Black',system-ui,sans-serif" fontWeight="800" fontStyle="italic" fontSize="60"
                          fill="none" stroke={"url(#" + id + "c)"} strokeWidth="4.6" strokeLinejoin="round" filter={"url(#" + id + "f)"}
                        >
                          {folder.wordmark}
                        </text>
                      </svg>
                    ) : null}
                  </div>
                  <svg className="ffl-pclip" viewBox="0 0 24 94" width={pcH * (24 / 94)} height={pcH} style={{ top: -pcH * 0.13 }}>
                    <defs>
                      <linearGradient
                        ref={(el) => {
                          part(k).grad = el
                        }}
                        id={id + "p"} x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(18 .5 .5)"
                      >
                        <stop offset="0" style={{ stopColor: "var(--muted)" }} />
                        <stop offset=".3" style={{ stopColor: "var(--on-color)" }} />
                        <stop offset=".5" style={{ stopColor: "var(--muted)" }} />
                        <stop offset=".72" style={{ stopColor: "var(--on-color)" }} />
                        <stop offset="1" style={{ stopColor: "var(--muted)" }} />
                      </linearGradient>
                    </defs>
                    <path d="M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30" fill="none" stroke={"url(#" + id + "p)"} strokeWidth="2.1" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <div className="ffl-spine" style={{ width: SPINE * 100 + "%" }} aria-hidden="true" />
              <svg
                ref={(el) => {
                  part(k).bclip = el
                }}
                className="ffl-bclip"
                viewBox="0 0 120 64"
                width={bcW}
                height={bcW * (64 / 120)}
                style={{ marginLeft: fw - bcW * (104 / 120), marginTop: fh * 0.415 - bcW * (32 / 120), transformOrigin: "80% 50%" }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" style={{ stopColor: "var(--on-color)" }} />
                    <stop offset=".5" style={{ stopColor: "var(--muted)" }} />
                    <stop offset="1" style={{ stopColor: "var(--on-color)" }} />
                  </linearGradient>
                  <linearGradient id={id + "g"} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" style={{ stopColor: "var(--on-color)", stopOpacity: 0 }} />
                    <stop offset=".5" style={{ stopColor: "var(--on-color)", stopOpacity: 0.5 }} />
                    <stop offset="1" style={{ stopColor: "var(--on-color)", stopOpacity: 0 }} />
                  </linearGradient>
                  <clipPath id={id + "k"}>
                    <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" />
                  </clipPath>
                </defs>
                <path d="M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49" fill="none" stroke={"url(#" + id + "w)"} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" style={{ fill: "var(--on-yellow)" }} />
                <g clipPath={"url(#" + id + "k)"}>
                  <rect
                    ref={(el) => {
                      part(k).gloss = el
                    }}
                    x="86" y="5" width="9" height="54" fill={"url(#" + id + "g)"}
                  />
                </g>
              </svg>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default FrostedFolderLookbook
