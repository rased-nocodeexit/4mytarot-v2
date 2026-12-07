/**
 * The 3D scene of the home opening (three.js), drawn across the whole first screen:
 *
 * - the drawn card: one large tarot card with a gold metal rim, floating upright, tilting to
 *   the pointer. It rises and turns in when the scene starts; every few seconds it turns once
 *   around and shows the next card ("draw your card"), and a sheen of light runs over it;
 * - behind it the dial: an astrolabe wheel drawn in gold (rings, ticks, twelve houses with
 *   Roman numerals) turning slowly, a counter-turning inner wheel, and soft rays of light;
 * - the orbit: a ring of smaller cards circling the drawn card like the ring of a planet —
 *   behind it above, in front of it below — each turning on itself;
 * - twinkling gold dust.
 *
 * The scene is placed by an element of the page (`anchor`): the drawn card sits in its
 * middle and is sized by its height, so the composition follows the layout at every width.
 *
 * Decoration only: the canvas is aria-hidden, takes no pointer events and holds no content.
 * Loaded lazily by ./HeroStage.client — the only importer of this module.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ClampToEdgeWrapping,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  WebGLRenderer,
  type Texture,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const CARD = { w: 1.5, h: 2.25, rim: 0.045, depth: 0.045, radius: 0.1 }
const FOV = 35
const CAM_Z = 12
const GOLD = 0xe9c46a
/** Seconds the drawn card rests before it turns to the next one, and the length of a turn. */
const REST = 5.5
const TURN = 1.5
/** Radius of the dial behind the card and of the orbit of small cards (in card units). */
const DIAL = 1.9
const ORBIT = 1.75
/** The orbit is a disc seen from above (turned about X), rolled a little and set low on the card. */
const ORBIT_TILT = -1.2
const ORBIT_ROLL = -0.14
const ORBIT_Y = -0.35
const ORBIT_SPEED = 0.1
/** Share of the anchor's height the drawn card takes. */
const CARD_SHARE = 0.62

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** Face geometry whose UVs span the whole card (ShapeGeometry uses raw coordinates). */
function faceGeometry() {
  const g = new ShapeGeometry(roundedRect(CARD.w, CARD.h, CARD.radius), 8)
  const pos = g.getAttribute('position')
  const uv = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    // Slightly inset: some scans carry a pale paper margin.
    uv[i * 2] = 0.028 + ((pos.getX(i) + CARD.w / 2) / CARD.w) * 0.944
    uv[i * 2 + 1] = 0.028 + ((pos.getY(i) + CARD.h / 2) / CARD.h) * 0.944
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  return g
}

/** Soft round light for glows and dust. */
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,236,190,1)')
  g.addColorStop(0.25, 'rgba(240,196,104,0.55)')
  g.addColorStop(0.6, 'rgba(200,140,50,0.12)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

const TAU = Math.PI * 2
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

function canvasTexture(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

/** The outer wheel of the dial: rings, a scale of ticks, twelve houses with Roman numerals. */
function dialTexture() {
  const S = 1024
  const R = S / 2
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!
  ctx.translate(R, R)
  ctx.strokeStyle = ctx.fillStyle = '#f1d488'
  const circle = (r: number, lw: number) => {
    ctx.lineWidth = lw
    ctx.beginPath()
    ctx.arc(0, 0, r * R, 0, TAU)
    ctx.stroke()
  }
  const spoke = (a: number, r0: number, r1: number, lw: number) => {
    ctx.lineWidth = lw
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r0 * R, Math.sin(a) * r0 * R)
    ctx.lineTo(Math.cos(a) * r1 * R, Math.sin(a) * r1 * R)
    ctx.stroke()
  }
  circle(0.985, 2.5)
  circle(0.95, 1.2)
  circle(0.8, 1.2)
  circle(0.785, 2.5)
  for (let i = 0; i < 180; i++) spoke((i / 180) * TAU, i % 15 === 0 ? 0.915 : i % 5 === 0 ? 0.93 : 0.94, 0.95, i % 5 === 0 ? 2 : 1)
  ctx.font = `500 ${Math.round(R * 0.07)}px "Cormorant Garamond", "Playfair Display", Georgia, "Times New Roman", serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < 12; i++) {
    spoke((i / 12) * TAU, 0.8, 0.915, 1.5)
    const a = ((i + 0.5) / 12) * TAU - Math.PI / 2
    ctx.save()
    ctx.rotate(a + Math.PI / 2)
    ctx.fillText(ROMAN[i], 0, -0.857 * R)
    ctx.restore()
  }
  return canvasTexture(c)
}

/** The inner wheel: a fine ring of dots and a twelve-pointed star of chords. */
function wheelTexture() {
  const S = 768
  const R = S / 2
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!
  ctx.translate(R, R)
  ctx.strokeStyle = ctx.fillStyle = '#f1d488'
  ctx.lineWidth = 1.2
  for (const r of [0.97, 0.9]) {
    ctx.beginPath()
    ctx.arc(0, 0, r * R, 0, TAU)
    ctx.stroke()
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU
    ctx.beginPath()
    ctx.arc(Math.cos(a) * 0.935 * R, Math.sin(a) * 0.935 * R, i % 6 === 0 ? 4 : 1.6, 0, TAU)
    ctx.fill()
  }
  // Chords: every point joined to the fifth next one (a twelve-pointed star).
  ctx.lineWidth = 1
  ctx.globalAlpha = 0.75
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    const b = ((i + 5) / 12) * TAU
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * 0.9 * R, Math.sin(a) * 0.9 * R)
    ctx.lineTo(Math.cos(b) * 0.9 * R, Math.sin(b) * 0.9 * R)
    ctx.stroke()
  }
  return canvasTexture(c)
}

/** Rays of light: soft spokes of uneven width, fading outwards. */
function raysTexture(random: () => number) {
  const S = 512
  const R = S / 2
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!
  ctx.translate(R, R)
  ctx.fillStyle = '#ffe2a0'
  let a = 0
  while (a < TAU) {
    const w = 0.02 + random() * 0.07
    ctx.globalAlpha = 0.25 + random() * 0.75
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, R, a, a + w)
    ctx.closePath()
    ctx.fill()
    a += w + 0.03 + random() * 0.1
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'destination-in'
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R)
  g.addColorStop(0, 'rgba(0,0,0,0.9)')
  g.addColorStop(0.45, 'rgba(0,0,0,0.35)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(-R, -R, S, S)
  return canvasTexture(c)
}

/** A slanted band of light that runs over the drawn card. */
function sheenTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 8
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 256, 0)
  g.addColorStop(0.3, 'rgba(255,240,205,0)')
  g.addColorStop(0.5, 'rgba(255,240,205,0.55)')
  g.addColorStop(0.7, 'rgba(255,240,205,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 8)
  const t = canvasTexture(c)
  t.wrapS = t.wrapT = ClampToEdgeWrapping
  t.center.set(0.5, 0.5)
  t.rotation = 0.6
  return t
}

/** The card back, drawn: black, a double gold frame, a four-pointed star, small diamonds. */
function backTexture() {
  const W = 512
  const H = 768
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 520)
  bg.addColorStop(0, '#2a2110')
  bg.addColorStop(0.55, '#0f0c07')
  bg.addColorStop(1, '#050403')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const gold = ctx.createLinearGradient(0, 0, W, H)
  gold.addColorStop(0, '#f6e2a6')
  gold.addColorStop(0.5, '#c8963c')
  gold.addColorStop(1, '#f0d48a')
  ctx.strokeStyle = gold
  ctx.fillStyle = gold
  const frame = (inset: number, r: number, lw: number) => {
    ctx.lineWidth = lw
    ctx.beginPath()
    ctx.roundRect(inset, inset, W - inset * 2, H - inset * 2, r)
    ctx.stroke()
  }
  frame(26, 22, 4)
  frame(42, 14, 1.5)
  const star = (cx: number, cy: number, rx: number, ry: number) => {
    ctx.beginPath()
    ctx.moveTo(cx, cy - ry)
    ctx.quadraticCurveTo(cx, cy, cx + rx, cy)
    ctx.quadraticCurveTo(cx, cy, cx, cy + ry)
    ctx.quadraticCurveTo(cx, cy, cx - rx, cy)
    ctx.quadraticCurveTo(cx, cy, cx, cy - ry)
    ctx.fill()
  }
  star(W / 2, H / 2, 92, 132)
  ctx.lineWidth = 1.5
  for (const r of [150, 190]) {
    ctx.beginPath()
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (const [x, y] of [
    [W / 2, 92],
    [W / 2, H - 92],
    [86, H / 2],
    [W - 86, H / 2],
  ]) {
    star(x, y, 12, 18)
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

/** Deterministic pseudo-random numbers, so the vortex looks the same on every visit. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function start(
  canvas: HTMLCanvasElement,
  opts: {
    /** Element whose box places and sizes the drawn card. */
    anchor: HTMLElement
    /** Large textures of the cards the drawn card cycles through. */
    drawn: string[]
    /** Small textures of the cards in the vortex. */
    orbit: string[]
    onReady: () => void
  },
): () => void {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2

  const scene = new Scene()
  const fog = new Fog(0x050403, CAM_Z + 1, CAM_Z + 13)
  scene.fog = fog
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env
  scene.environmentIntensity = 0.45

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 80)
  scene.add(new AmbientLight(0xfff0d8, 0.7))
  const key = new DirectionalLight(0xfff3dc, 2.4)
  key.position.set(-3, 4, 9)
  scene.add(key)

  // Everything sits in `world`, which is moved and scaled to the anchor element.
  const world = new Group()
  scene.add(world)
  const core = new PointLight(0xffc35a, 16, 20, 2)
  core.position.set(0, 0, -0.6)
  world.add(core)

  const disposables: { dispose(): void }[] = [env, pmrem]
  const glow = glowTexture()
  const back = backTexture()
  disposables.push(glow, back)
  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  back.anisotropy = maxAniso

  const bodyGeometry = new ExtrudeGeometry(roundedRect(CARD.w + CARD.rim * 2, CARD.h + CARD.rim * 2, CARD.radius + CARD.rim), {
    depth: CARD.depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 8,
  })
  bodyGeometry.translate(0, 0, -CARD.depth / 2)
  const face = faceGeometry()
  const rimMaterial = new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.28, envMapIntensity: 1.6 })
  const backMaterial = new MeshStandardMaterial({ map: back, metalness: 0.35, roughness: 0.45 })
  disposables.push(bodyGeometry, face, rimMaterial, backMaterial)

  /** Scene time, and the moment the first card was there (the entrance starts then). */
  let time = 0
  let born = -1
  const loader = new TextureLoader()
  const load = (url: string, onLoad: (t: Texture) => void, onDone?: () => void) =>
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = SRGBColorSpace
        texture.anisotropy = maxAniso
        disposables.push(texture)
        onLoad(texture)
        onDone?.()
      },
      undefined,
      () => onDone?.(),
    )
  const artMaterial = () => {
    const m = new MeshStandardMaterial({ color: 0x1a1712, metalness: 0.05, roughness: 0.5, envMapIntensity: 0.5 })
    disposables.push(m)
    return m
  }
  const show = (m: MeshStandardMaterial, t: Texture) => {
    m.map = t
    m.color = new Color(0xffffff)
    m.needsUpdate = true
  }
  /** A card: gold body, art on the front, the drawn back behind. */
  const makeCard = (art: MeshStandardMaterial) => {
    const g = new Group()
    const front = new Mesh(face, art)
    front.position.z = CARD.depth / 2 + 0.011
    const rear = new Mesh(face, backMaterial)
    rear.position.z = -CARD.depth / 2 - 0.011
    rear.rotation.y = Math.PI
    g.add(new Mesh(bodyGeometry, rimMaterial), front, rear)
    return g
  }

  // ---- The drawn card --------------------------------------------------------------------
  const drawnArt = artMaterial()
  const drawn = makeCard(drawnArt)
  drawn.position.z = 1.1
  world.add(drawn)
  const drawnTextures: (Texture | undefined)[] = []
  opts.drawn.forEach((url, i) =>
    load(
      url,
      (t) => {
        drawnTextures[i] = t
        if (i === 0) show(drawnArt, t)
      },
      i === 0
        ? () => {
            born = time
            opts.onReady()
          }
        : undefined,
    ),
  )

  // ---- Light behind it: glow, rays and the dial ------------------------------------------
  const random = seeded(7)
  const lights: (MeshBasicMaterial | PointsMaterial)[] = []
  const lightMaterial = (opacity: number, extra: ConstructorParameters<typeof MeshBasicMaterial>[0] = {}) => {
    const m = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity, depthWrite: false, fog: false, ...extra })
    lights.push(m)
    disposables.push(m)
    return m
  }
  /**
   * Everything flat behind the card, also behind the far half of the orbit (so its light does
   * not wash over those cards); scaled down where the screen is narrow. FAR makes up for the
   * distance, so the sizes below read as if the plates stood at the card.
   */
  const FAR = 1.12
  const decor = new Group()
  world.add(decor)
  const plate = (size: number, z: number, material: MeshBasicMaterial) => {
    const mesh = new Mesh(new PlaneGeometry(size * FAR, size * FAR), material)
    mesh.position.z = z
    decor.add(mesh)
    disposables.push(mesh.geometry)
    return mesh
  }
  const haloMaterial = lightMaterial(1, { map: glow, color: 0xffffff, toneMapped: false })
  const halo = plate(8.5, -2.3, haloMaterial)
  const raysMap = raysTexture(random)
  const raysMaterial = lightMaterial(0.5, { map: raysMap, color: 0xffffff, toneMapped: false })
  const rays = [plate(7.4, -2.5, raysMaterial), plate(6.2, -2.45, raysMaterial)]
  const dialMap = dialTexture()
  const wheelMap = wheelTexture()
  dialMap.anisotropy = wheelMap.anisotropy = maxAniso
  const dialMaterial = lightMaterial(0.9, { map: dialMap, color: 0xffffff })
  const dial = plate(DIAL * 2, -2.2, dialMaterial)
  const wheel = plate(DIAL * 2 * 0.775, -2.15, lightMaterial(0.5, { map: wheelMap, color: 0xffffff }))
  disposables.push(raysMap, dialMap, wheelMap)

  // ---- The sheen that runs over the drawn card -------------------------------------------
  const sheenMap = sheenTexture()
  const sheenMaterial = new MeshBasicMaterial({ map: sheenMap, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })
  const sheen = new Mesh(face, sheenMaterial)
  sheen.position.z = CARD.depth / 2 + 0.016
  drawn.add(sheen)
  disposables.push(sheenMap, sheenMaterial)

  // ---- The orbit: a ring of cards around the drawn card ----------------------------------
  const disc = new Group()
  // The far half passes behind the card, the near half in front of its foot.
  disc.rotation.set(ORBIT_TILT, 0, ORBIT_ROLL)
  disc.position.y = ORBIT_Y
  world.add(disc)
  const orbitArts = opts.orbit.map((url) => {
    const m = artMaterial()
    load(url, (t) => show(m, t))
    return m
  })
  // The cards follow the disc but face the viewer (their art is what one should see), each
  // swaying a little on its own.
  const ORBITERS = 10
  const orbiters: { card: Group; radius: number; angle: number; lift: number; phase: number; lean: number }[] = []
  for (let i = 0; i < ORBITERS; i++) {
    const card = makeCard(orbitArts[i % orbitArts.length])
    card.scale.setScalar(0.22 + random() * 0.06)
    world.add(card)
    orbiters.push({
      card,
      radius: ORBIT + (random() - 0.5) * 0.2,
      angle: ((i + (random() - 0.5) * 0.4) / ORBITERS) * TAU,
      lift: (random() - 0.5) * 0.24,
      phase: random() * TAU,
      lean: (random() - 0.5) * 0.5,
    })
  }
  // The path of the orbit: one fine gold circle and a fainter, wider one.
  const pathMaterial = lightMaterial(0.5)
  const outerMaterial = lightMaterial(0.2)
  for (const [r, m] of [
    [ORBIT, pathMaterial],
    [ORBIT * 1.22, outerMaterial],
  ] as const) {
    const circle = new Mesh(new TorusGeometry(r, 0.005, 6, 240), m)
    disc.add(circle)
    disposables.push(circle.geometry)
  }

  // ---- Gold dust: two clouds that twinkle against each other ------------------------------
  const dusts: { points: Points; material: PointsMaterial; phase: number }[] = []
  for (const [count, size, phase] of [
    [200, 0.085, 0],
    [120, 0.14, Math.PI],
  ]) {
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 1.2 + random() * 8
      const a = random() * TAU
      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = (random() - 0.5) * 6.5
      positions[i * 3 + 2] = Math.sin(a) * r * 0.6
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(positions, 3))
    const material = new PointsMaterial({ map: glow, color: 0xffdf9a, size, transparent: true, opacity: 0.85, depthWrite: false })
    lights.push(material)
    const points = new Points(geometry, material)
    world.add(points)
    dusts.push({ points, material, phase })
    disposables.push(geometry, material)
  }

  // ---- Theme: lights glow on black; on ivory they are drawn as gold ink ------------------
  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === 'light'
    fog.color = new Color(light ? 0xf8f4ea : 0x050403)
    for (const m of lights) {
      m.blending = light ? NormalBlending : AdditiveBlending
      m.needsUpdate = true
    }
    haloMaterial.opacity = light ? 0.5 : 1
    raysMaterial.opacity = light ? 0.22 : 0.5
    dialMaterial.opacity = light ? 0.7 : 0.9
  }
  applyTheme()
  const themeObserver = new MutationObserver(applyTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  // ---- Size and placement ----------------------------------------------------------------
  let fit = 1
  const viewH = 2 * Math.tan((FOV * Math.PI) / 360) * CAM_Z
  const place = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const unit = viewH / h // world units per CSS pixel at the depth of the core
    const c = canvas.getBoundingClientRect()
    const a = opts.anchor.getBoundingClientRect()
    world.position.set((a.left + a.width / 2 - (c.left + w / 2)) * unit, -(a.top + a.height / 2 - (c.top + h / 2)) * unit, 0)
    // The drawn card is a little nearer than the core, hence the last factor.
    const scale = ((a.height * CARD_SHARE * unit) / (CARD.h + CARD.rim * 2)) * ((CAM_Z - 1.1) / CAM_Z)
    world.scale.setScalar(scale)
    // The dial keeps inside the screen: room from the card's middle to the nearer side.
    const room = (Math.min(a.left + a.width / 2 - c.left, c.left + w - (a.left + a.width / 2)) * unit) / scale
    fit = Math.min(1, Math.max(0.62, room / (DIAL * 0.97)))
  }
  const observer = new ResizeObserver(place)
  observer.observe(canvas)
  observer.observe(opts.anchor)
  place()

  // ---- Pointer (the canvas itself takes no events) ---------------------------------------
  const pointer = { x: 0, y: 0 }
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  // ---- Loop (only while the stage is on screen and the tab is visible) --------------------
  let raf = 0
  let running = false
  let onScreen = false
  let last = performance.now()
  let sheenAt = Infinity
  let clock = 0 // time since the drawn card last came to rest
  let shown = 0
  let swapped = false
  const cam = { x: 0, y: 0 }
  const tilt = { x: 0, y: 0 }

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt

    // The drawn card: rest, then one full turn; behind its back the next card is put on.
    clock += dt
    let turn = 0
    if (clock > REST) {
      const p = Math.min((clock - REST) / TURN, 1)
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      turn = e * Math.PI * 2
      if (!swapped && p >= 0.5) {
        swapped = true
        const next = (shown + 1) % opts.drawn.length
        const texture = drawnTextures[next]
        if (texture) {
          shown = next
          show(drawnArt, texture)
        }
      }
      if (p >= 1) {
        clock = 0
        swapped = false
        sheenAt = time + 0.15
      }
    }
    // Entrance: the card rises and turns in, the dial opens.
    const k = born < 0 ? 0 : Math.min((time - born) / 2, 1)
    const enter = 1 - Math.pow(1 - k, 3)
    if (born >= 0 && sheenAt === Infinity && k >= 1) sheenAt = time
    tilt.x += (pointer.y * 0.16 - tilt.x) * 0.06
    tilt.y += (pointer.x * 0.3 - tilt.y) * 0.06
    drawn.rotation.set(tilt.x, tilt.y + turn + (1 - enter) * -Math.PI + Math.sin(time * 0.6) * 0.06, Math.sin(time * 0.45) * 0.015)
    drawn.position.y = Math.sin(time * 0.9) * 0.07 - (1 - enter) * 0.9

    const s = (time - sheenAt) / 1.2
    if (s >= 0 && s <= 1) {
      sheenMaterial.opacity = Math.sin(s * Math.PI)
      sheenMap.offset.x = 0.75 - s * 1.5
    } else if (sheenMaterial.opacity !== 0) sheenMaterial.opacity = 0

    decor.scale.setScalar(fit * (0.72 + 0.28 * enter))
    dial.rotation.z -= dt * 0.035
    wheel.rotation.z += dt * 0.06
    rays[0].rotation.z += dt * 0.02
    rays[1].rotation.z -= dt * 0.03
    halo.scale.setScalar(1 + Math.sin(time * 1.3) * 0.04)

    const roll = ORBIT_ROLL + Math.sin(time * 0.1) * 0.03
    const grow = 0.8 + 0.2 * enter
    disc.rotation.z = roll
    disc.scale.setScalar(grow)
    const cr = Math.cos(roll)
    const sr = Math.sin(roll)
    const ct = Math.cos(ORBIT_TILT)
    const st = Math.sin(ORBIT_TILT)
    for (const o of orbiters) {
      o.angle += ORBIT_SPEED * dt
      // A point of the disc, carried through the disc's roll and tilt.
      const x = Math.cos(o.angle) * o.radius
      const y = Math.sin(o.angle) * o.radius
      const z = o.lift + Math.sin(time * 0.5 + o.phase) * 0.08
      const y1 = x * sr + y * cr
      o.card.position.set((x * cr - y * sr) * grow, (y1 * ct - z * st) * grow + ORBIT_Y, (y1 * st + z * ct) * grow)
      o.card.rotation.set(-0.12, Math.sin(time * 0.45 + o.phase) * 0.55 + o.lean, o.lean * 0.4)
    }
    for (const d of dusts) {
      d.points.rotation.y += dt * 0.03
      d.material.opacity = 0.55 + Math.sin(time * 0.9 + d.phase) * 0.35
    }

    cam.x += (pointer.x * 0.55 - cam.x) * 0.04
    cam.y += (-pointer.y * 0.3 - cam.y) * 0.04
    camera.position.set(cam.x, cam.y, CAM_Z)
    camera.lookAt(0, 0, 0)

    renderer.render(scene, camera)
  }
  const update = () => {
    const should = onScreen && !document.hidden
    if (should === running) return
    running = should
    cancelAnimationFrame(raf)
    if (running) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }
  const viewObserver = new IntersectionObserver(
    (entries) => {
      onScreen = entries[0]?.isIntersecting ?? false
      update()
    },
    { rootMargin: '100px' },
  )
  viewObserver.observe(canvas)
  document.addEventListener('visibilitychange', update)

  return () => {
    cancelAnimationFrame(raf)
    observer.disconnect()
    viewObserver.disconnect()
    themeObserver.disconnect()
    document.removeEventListener('visibilitychange', update)
    window.removeEventListener('pointermove', onMove)
    for (const d of disposables) d.dispose()
    renderer.dispose()
  }
}
