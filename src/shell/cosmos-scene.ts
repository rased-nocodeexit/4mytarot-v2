/**
 * The WebGL scene behind the public site (three.js): gold dust drifting in depth and an
 * armillary sphere — thin gold rings with small "planets" turning on different axes — that
 * sits behind the artwork of a page opening (any element marked `data-cosmos-anchor`).
 * Scrolling moves the viewer through the dust (near grains pass faster than far ones); the
 * pointer tilts the sphere.
 *
 * Pure decoration: it draws on one fixed, aria-hidden canvas and never touches the document,
 * so the HTML, the layout and the content stay exactly as rendered on the server. Loaded
 * lazily by ./Cosmos.client; this module is the only place that imports three.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from 'three'

const FOV = 50
const CAM_Z = 6
/** Half extents of the dust volume (world units). */
const BOX = { x: 11, y: 7, zNear: 3, zFar: -9 }

const DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // Slow drift, and a parallax flow with the page scroll: near grains travel further.
    float depth = (p.z - ${BOX.zFar.toFixed(1)}) / ${(BOX.zNear - BOX.zFar).toFixed(1)};
    p.y += uTime * 0.035 * (0.4 + aSize) + uScroll * (1.2 + depth * 3.2);
    p.y = mod(p.y + ${BOX.y.toFixed(1)}, ${(BOX.y * 2).toFixed(1)}) - ${BOX.y.toFixed(1)};
    p.x += sin(uTime * 0.12 + aPhase) * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * 46.0 / -mv.z;
    vAlpha = 0.3 + 0.7 * (0.5 + 0.5 * sin(uTime * (0.5 + aSize) + aPhase));
  }
`
const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha * uOpacity);
  }
`

export function start(canvas: HTMLCanvasElement): () => void {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 40)
  camera.position.z = CAM_Z
  const viewH = 2 * Math.tan((FOV * Math.PI) / 360) * CAM_Z

  // ---- Gold dust -----------------------------------------------------------------------
  const count = window.innerWidth < 700 ? 420 : 1300
  const positions = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() * 2 - 1) * BOX.x
    positions[i * 3 + 1] = (Math.random() * 2 - 1) * BOX.y
    positions[i * 3 + 2] = BOX.zFar + Math.random() * (BOX.zNear - BOX.zFar)
    // Mostly fine dust, a few larger glints.
    sizes[i] = 0.25 + Math.pow(Math.random(), 4) * 1.5
    phases[i] = Math.random() * Math.PI * 2
  }
  const dustGeometry = new BufferGeometry()
  dustGeometry.setAttribute('position', new BufferAttribute(positions, 3))
  dustGeometry.setAttribute('aSize', new BufferAttribute(sizes, 1))
  dustGeometry.setAttribute('aPhase', new BufferAttribute(phases, 1))
  const dustMaterial = new ShaderMaterial({
    vertexShader: DUST_VERTEX,
    fragmentShader: DUST_FRAGMENT,
    uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uPixelRatio: { value: dpr }, uColor: { value: new Color() }, uOpacity: { value: 1 } },
    transparent: true,
    depthWrite: false,
  })
  const dust = new Points(dustGeometry, dustMaterial)
  dust.frustumCulled = false
  scene.add(dust)

  // ---- Armillary sphere ----------------------------------------------------------------
  const ringMaterial = new MeshBasicMaterial({ transparent: true, depthWrite: false })
  const planetMaterial = new MeshBasicMaterial({ transparent: true, depthWrite: false })
  const planetGeometry = new SphereGeometry(0.028, 12, 12)
  const sphere = new Group()
  const rings: { mesh: Mesh; speed: number }[] = []
  const RINGS = [
    { r: 1.0, tilt: [1.25, 0.0], speed: 0.22 },
    { r: 1.2, tilt: [1.05, 0.9], speed: -0.16 },
    { r: 1.4, tilt: [1.45, -0.7], speed: 0.11 },
    { r: 1.6, tilt: [0.75, 0.35], speed: -0.07 },
  ] as const
  for (const def of RINGS) {
    // The holder carries the tilt; the ring turns inside it about its own axis.
    const holder = new Group()
    holder.rotation.set(def.tilt[0], def.tilt[1], 0)
    const mesh = new Mesh(new TorusGeometry(def.r, 0.0055, 6, 180), ringMaterial)
    const planet = new Mesh(planetGeometry, planetMaterial)
    planet.position.set(def.r, 0, 0)
    mesh.add(planet)
    holder.add(mesh)
    sphere.add(holder)
    rings.push({ mesh, speed: def.speed })
  }
  sphere.visible = false
  scene.add(sphere)

  // ---- Theme: pale gold light on black, deep gold ink on ivory ---------------------------
  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === 'light'
    const gold = light ? new Color('hsl(36, 70%, 34%)') : new Color('hsl(45, 90%, 74%)')
    dustMaterial.uniforms.uColor.value = gold
    dustMaterial.uniforms.uOpacity.value = light ? 0.55 : 0.9
    dustMaterial.blending = light ? NormalBlending : AdditiveBlending
    for (const material of [ringMaterial, planetMaterial]) {
      material.color = gold
      material.blending = light ? NormalBlending : AdditiveBlending
      material.needsUpdate = true
    }
    ringMaterial.opacity = light ? 0.4 : 0.5
    planetMaterial.opacity = light ? 0.8 : 1
    dustMaterial.needsUpdate = true
  }
  applyTheme()
  const themeObserver = new MutationObserver(applyTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  // ---- Size, pointer, loop ---------------------------------------------------------------
  let width = 0
  let height = 0
  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  const pointer = { x: 0, y: 0 }
  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX / width - 0.5
    pointer.y = e.clientY / height - 0.5
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  let anchor: Element | null = null
  let frame = 0
  let raf = 0
  let last = performance.now()
  let time = 0
  const tilt = { x: 0, y: 0 }

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt

    dustMaterial.uniforms.uTime.value = time
    dustMaterial.uniforms.uScroll.value = window.scrollY / Math.max(height, 1)
    dust.rotation.y += (pointer.x * 0.08 - dust.rotation.y) * 0.04
    dust.rotation.x += (pointer.y * 0.05 - dust.rotation.x) * 0.04

    // Look for the page's artwork now and then (client navigation swaps the page).
    if (frame++ % 30 === 0) anchor = document.querySelector('[data-cosmos-anchor]')
    const rect = anchor?.getBoundingClientRect()
    if (rect && rect.width > 0 && rect.bottom > -100 && rect.top < height + 100) {
      const unit = viewH / height // world units per CSS pixel at z = 0
      sphere.visible = true
      sphere.position.set((rect.left + rect.width / 2 - width / 2) * unit, -(rect.top + rect.height / 2 - height / 2) * unit, 0)
      sphere.scale.setScalar((Math.min(rect.width, rect.height) * 0.56 * unit) / 1.6)
      tilt.x += (pointer.y * 0.5 - tilt.x) * 0.05
      tilt.y += (pointer.x * 0.7 - tilt.y) * 0.05
      sphere.rotation.set(tilt.x, time * 0.05 + tilt.y, 0)
      for (const ring of rings) ring.mesh.rotation.z += ring.speed * dt
    } else {
      sphere.visible = false
    }

    renderer.render(scene, camera)
  }
  const onVisibility = () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)
  raf = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(raf)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onPointer)
    themeObserver.disconnect()
    dustGeometry.dispose()
    dustMaterial.dispose()
    planetGeometry.dispose()
    ringMaterial.dispose()
    planetMaterial.dispose()
    for (const ring of rings) ring.mesh.geometry.dispose()
    renderer.dispose()
  }
}
