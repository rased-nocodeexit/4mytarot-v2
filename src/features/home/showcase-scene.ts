/**
 * The 3D scene of the home premium showcase (three.js): seven tarot cards — real artwork on
 * the face, a drawn back, a gold metal rim — stand in a ring around a glowing armillary
 * sphere on a lit platform, in drifting gold dust. The ring turns the chosen card to the
 * front; that card steps forward, grows, turns once from its back to its face and tilts to
 * the pointer. Far cards sink into the dark (fog) and show their backs.
 *
 * Input: click a card to choose it, drag sideways for the next / previous one.
 * Decoration only: the canvas is aria-hidden; all text and controls are HTML next to it.
 * Loaded lazily by ./ShowcaseStage.client — the only importer of this module.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
  type Texture,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface ShowcaseScene {
  setActive(index: number): void
  dispose(): void
}

const CARD = { w: 1.5, h: 2.25, rim: 0.045, depth: 0.045, radius: 0.1 }
const RING = 2.9
const FOV = 35
const GOLD = 0xe9c46a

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

export function start(
  canvas: HTMLCanvasElement,
  opts: { images: string[]; initial: number; onSelect: (index: number) => void; onReady: () => void },
): ShowcaseScene {
  const n = opts.images.length
  const step = (Math.PI * 2) / n

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2

  const scene = new Scene()
  scene.fog = new Fog(0x050403, 8, 16)
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env
  scene.environmentIntensity = 0.45

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60)

  scene.add(new AmbientLight(0xfff0d8, 0.35))
  const key = new DirectionalLight(0xfff3dc, 2.4)
  key.position.set(2.5, 4, 9)
  scene.add(key)
  // The glowing sphere in the middle lights the cards from behind.
  const core = new PointLight(0xffc35a, 45, 14, 2)
  core.position.set(0, 0.2, 0)

  // Everything of the showcase lives in one group (shifted aside on wide stages).
  const world = new Group()
  scene.add(world)
  world.add(core)

  // ---- Cards -----------------------------------------------------------------------------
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

  const ring = new Group()
  world.add(ring)
  const loader = new TextureLoader()
  const cards: { inner: Group; body: Mesh; grow: number; flip: number }[] = []
  let loaded = 0
  const done = () => {
    if (++loaded === n) opts.onReady()
  }
  for (let i = 0; i < n; i++) {
    const a = i * step
    const pivot = new Group()
    pivot.position.set(Math.sin(a) * RING, 0, Math.cos(a) * RING)
    pivot.rotation.y = a
    const inner = new Group()
    const body = new Mesh(bodyGeometry, rimMaterial)
    body.userData.index = i
    const artMaterial = new MeshStandardMaterial({ color: 0x222222, metalness: 0.05, roughness: 0.5, envMapIntensity: 0.5 })
    disposables.push(artMaterial)
    loader.load(
      opts.images[i],
      (texture: Texture) => {
        texture.colorSpace = SRGBColorSpace
        texture.anisotropy = maxAniso
        artMaterial.map = texture
        artMaterial.color = new Color(0xffffff)
        artMaterial.needsUpdate = true
        disposables.push(texture)
        done()
      },
      undefined,
      done,
    )
    const front = new Mesh(face, artMaterial)
    front.position.z = CARD.depth / 2 + 0.011
    const rear = new Mesh(face, backMaterial)
    rear.position.z = -CARD.depth / 2 - 0.011
    rear.rotation.y = Math.PI
    inner.add(body, front, rear)
    pivot.add(inner)
    ring.add(pivot)
    cards.push({ inner, body, grow: 0, flip: 0 })
  }

  // ---- Centre: sun, armillary rings, glow -----------------------------------------------
  const additive = (opacity: number) => new MeshBasicMaterial({ color: GOLD, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false })
  const sunGeometry = new SphereGeometry(0.26, 24, 24)
  const sunMaterial = new MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })
  const sun = new Mesh(sunGeometry, sunMaterial)
  sun.position.y = 0.2
  world.add(sun)
  const glowMaterial = new MeshBasicMaterial({ map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false })
  const halo = new Mesh(new PlaneGeometry(8, 8), glowMaterial)
  halo.position.y = 0.2
  world.add(halo)
  const armillaryMaterial = additive(0.7)
  const armillary: { mesh: Mesh; speed: number }[] = []
  for (const def of [
    { r: 0.75, x: 1.2, y: 0, speed: 0.5 },
    { r: 0.98, x: 0.5, y: 0.9, speed: -0.35 },
    { r: 1.22, x: 1.45, y: -0.6, speed: 0.22 },
  ]) {
    const holder = new Group()
    holder.position.y = 0.2
    holder.rotation.set(def.x, def.y, 0)
    const mesh = new Mesh(new TorusGeometry(def.r, 0.008, 6, 120), armillaryMaterial)
    holder.add(mesh)
    world.add(holder)
    armillary.push({ mesh, speed: def.speed })
    disposables.push(mesh.geometry)
  }
  disposables.push(sunGeometry, sunMaterial, glowMaterial, halo.geometry, armillaryMaterial)

  // ---- Platform: light on the floor and two gold circles ---------------------------------
  const FLOOR = -CARD.h / 2 - 0.32
  const floorMaterial = new MeshBasicMaterial({ map: glow, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false })
  const floorGlow = new Mesh(new PlaneGeometry(11, 11), floorMaterial)
  floorGlow.rotation.x = -Math.PI / 2
  floorGlow.position.y = FLOOR
  world.add(floorGlow)
  const circleMaterial = additive(0.45)
  for (const r of [RING, RING + 0.75]) {
    const circle = new Mesh(new TorusGeometry(r, 0.006, 6, 200), circleMaterial)
    circle.rotation.x = Math.PI / 2
    circle.position.y = FLOOR + 0.01
    world.add(circle)
    disposables.push(circle.geometry)
  }
  disposables.push(floorGlow.geometry, floorMaterial, circleMaterial)

  // ---- Gold dust -------------------------------------------------------------------------
  const DUST = 260
  const dustPositions = new Float32Array(DUST * 3)
  for (let i = 0; i < DUST; i++) {
    const r = 1.2 + Math.random() * 4.6
    const a = Math.random() * Math.PI * 2
    dustPositions[i * 3] = Math.cos(a) * r
    dustPositions[i * 3 + 1] = FLOOR + Math.random() * 4.4
    dustPositions[i * 3 + 2] = Math.sin(a) * r
  }
  const dustGeometry = new BufferGeometry()
  dustGeometry.setAttribute('position', new BufferAttribute(dustPositions, 3))
  const dustMaterial = new PointsMaterial({ map: glow, color: 0xffdf9a, size: 0.085, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false })
  const dust = new Points(dustGeometry, dustMaterial)
  world.add(dust)
  disposables.push(dustGeometry, dustMaterial)

  // ---- State -----------------------------------------------------------------------------
  let active = opts.initial
  let target = -active * step
  let angle = target
  cards[active].grow = 1

  const pointer = new Vector2(0, 0)
  let distance = 11

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const aspect = w / h
    camera.aspect = aspect
    // Wide stage: the ring sits right of the middle (the text is on the left) and is framed a
    // little closer; otherwise the whole ring is fitted into the width.
    const wide = w >= 900
    world.position.x = wide ? 2 : 0
    const visible = 2 * Math.tan((FOV * Math.PI) / 360) // world height per unit of distance
    distance = wide ? 10.6 : Math.max(9.4, 7.7 / (visible * aspect))
    const fog = scene.fog as Fog
    fog.near = distance - 2.2
    fog.far = distance + 5.2
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  // ---- Input -----------------------------------------------------------------------------
  const raycaster = new Raycaster()
  let down: { x: number; y: number } | null = null
  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    return new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  const onMove = (e: PointerEvent) => {
    const p = local(e)
    pointer.set(Math.max(-1, Math.min(1, p.x)), Math.max(-1, Math.min(1, p.y)))
  }
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY }
  }
  const onUp = (e: PointerEvent) => {
    if (!down) return
    const dx = e.clientX - down.x
    const dy = e.clientY - down.y
    down = null
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      opts.onSelect((active + (dx < 0 ? 1 : -1) + n) % n)
      return
    }
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) return
    raycaster.setFromCamera(local(e), camera)
    const hit = raycaster.intersectObjects(
      cards.map((c) => c.body),
      false,
    )[0]
    if (hit && typeof hit.object.userData.index === 'number' && hit.object.userData.index !== active) opts.onSelect(hit.object.userData.index)
  }
  const onLeave = () => pointer.set(0, 0)
  canvas.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerdown', onDown, { passive: true })
  canvas.addEventListener('pointerup', onUp, { passive: true })
  canvas.addEventListener('pointerleave', onLeave, { passive: true })

  // ---- Loop (only while the stage is on screen and the tab is visible) --------------------
  let raf = 0
  let running = false
  let onScreen = false
  let last = performance.now()
  let time = 0
  const cam = { x: 0, y: 0 }

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt
    const ease = 1 - Math.exp(-dt * 4.5)

    angle += (target - angle) * ease
    ring.rotation.y = angle

    for (let i = 0; i < n; i++) {
      const card = cards[i]
      const on = i === active
      card.grow += ((on ? 1 : 0) - card.grow) * ease
      card.flip += (0 - card.flip) * (1 - Math.exp(-dt * 3.2))
      const g = card.grow
      card.inner.position.set(0, g * 0.16 + Math.sin(time * 1.1 + i) * 0.05, g * 0.75)
      card.inner.scale.setScalar(1 + g * 0.2)
      card.inner.rotation.set(-pointer.y * 0.22 * g, pointer.x * 0.34 * g + card.flip, Math.sin(time * 0.7 + i * 2) * 0.012)
    }

    for (const a of armillary) a.mesh.rotation.z += a.speed * dt
    halo.quaternion.copy(camera.quaternion)
    halo.scale.setScalar(1 + Math.sin(time * 1.3) * 0.04)
    dust.rotation.y += dt * 0.04

    cam.x += (pointer.x * 0.5 - cam.x) * 0.04
    cam.y += (pointer.y * 0.25 - cam.y) * 0.04
    camera.position.set(cam.x, 1.25 + cam.y, distance)
    camera.lookAt(0, -0.05, 0)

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

  return {
    setActive(index: number) {
      if (index === active) return
      active = index
      // Turn the short way round.
      const wanted = -index * step
      target = wanted + Math.round((angle - wanted) / (Math.PI * 2)) * Math.PI * 2
      // The newly chosen card turns once from its back to its face.
      cards[index].flip = Math.PI
    },
    dispose() {
      cancelAnimationFrame(raf)
      observer.disconnect()
      viewObserver.disconnect()
      document.removeEventListener('visibilitychange', update)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      for (const d of disposables) d.dispose()
      renderer.dispose()
    },
  }
}
