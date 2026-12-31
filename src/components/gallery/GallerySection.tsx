
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './GallerySection.css'
import { startVisibleAnimation } from '../../lib/visibleAnimation'

type GalleryArtwork = {
  title: string
  collection: string
  code: string
  accent: string
  subtitle: string
  image: string
}

type GalleryCollection = {
  name: string
  prefix: string
  imagePrefix: string
  folder: string
  count: number
  accent: string
  subtitle: string
}

const collectionData: GalleryCollection[] = [
  {
    name: 'ETE INAUGURATION',
    prefix: 'INT',
    imagePrefix: 'int',
    folder: 'inauguration',
    count: 5,
    accent: '#c5a45d',
    subtitle: 'The beginning of the mission.',
  },
  {
    name: 'ETE REVIEW',
    prefix: 'REV',
    imagePrefix: 'rev',
    folder: 'review',
    count: 32,
    accent: '#b8bec8',
    subtitle: 'A record of the mission in motion.',
  },
  {
    name: 'ETE VALEDICTORY',
    prefix: 'VAL',
    imagePrefix: 'val',
    folder: 'valedictory',
    count: 15,
    accent: '#a64b22',
    subtitle: 'The moments that remain.',
  },
]

const collections: GalleryArtwork[][] = collectionData.map((group) =>
  Array.from({ length: group.count }, (_, index) => {
    const number = index + 1

    return {
      title: `${group.name} ${String(number).padStart(2, '0')}`,
      collection: group.name,
      code: `${group.prefix}-${String(number).padStart(3, '0')}`,
      accent: group.accent,
      subtitle: group.subtitle,
      image: `/images/gallery/${group.folder}/${group.imagePrefix}${number}.webp`,
    }
  }),
)

const collectionNames = collectionData.map((collection) => collection.name)


const TAU = Math.PI * 2
const OUTER_RADIUS = 27
const INNER_RADIUS = 17

// Divide every collection between the inner and outer exhibition walls.
const OUTER_ARTWORKS = collections.map((group) =>
  group.filter((_, index) => index % 2 === 0),
)

const INNER_ARTWORKS = collections.map((group) =>
  group.filter((_, index) => index % 2 !== 0),
)

const innerArtworks = INNER_ARTWORKS.flat()

const outerEntries = collections.flatMap((_, collectionIndex) => [
  { type: 'board' as const, collectionIndex },
  ...OUTER_ARTWORKS[collectionIndex].map((artwork) => ({
    type: 'artwork' as const,
    artwork,
  })),
])

// Each wall uses its own actual item count.
// This ensures both walls distribute their photographs across 360 degrees.
const outerStep = TAU / outerEntries.length
const innerStep = TAU / innerArtworks.length

const collectionStartSlots = [0]
let runningOuterSlot = 0

for (let index = 0; index < collections.length - 1; index++) {
  runningOuterSlot += 1 + OUTER_ARTWORKS[index].length
  collectionStartSlots.push(runningOuterSlot)
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Could not create gallery canvas context.')

  return { canvas, context }
}

function createPlaceholderTexture(artwork: GalleryArtwork) {
  const { canvas, context: ctx } = makeCanvas(300, 200)
  ctx.scale(0.5, 0.5)

  ctx.fillStyle = '#171a1f'
  ctx.fillRect(0, 0, 600, 400)

  ctx.fillStyle = '#25252a'
  ctx.fillRect(18, 18, 564, 364)

  ctx.strokeStyle = '#c5a45d'
  ctx.lineWidth = 3
  ctx.strokeRect(28, 28, 544, 344)

  ctx.fillStyle = '#c5a45d'
  ctx.font = 'bold 17px monospace'
  ctx.fillText('FODSE / SVCE', 48, 75)

  ctx.fillStyle = '#e8e0d0'
  ctx.font = 'bold 27px Georgia, serif'
  ctx.fillText(artwork.collection, 48, 180, 500)

  ctx.fillStyle = '#b8bec8'
  ctx.font = '18px monospace'
  ctx.fillText(artwork.code, 48, 225)

  ctx.fillStyle = '#c5a45d'
  ctx.font = '14px monospace'
  ctx.fillText('ARCHIVE IMAGE', 48, 330)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

function createBoardTexture(collection: string, number: number, total: number) {
  const { canvas, context: ctx } = makeCanvas(400, 500)

  ctx.fillStyle = '#ded2b7'
  ctx.fillRect(0, 0, 400, 500)

  ctx.fillStyle = '#211d17'
  ctx.fillRect(12, 12, 376, 476)

  ctx.fillStyle = '#ded2b7'
  ctx.fillRect(18, 18, 364, 464)

  ctx.strokeStyle = '#9c7943'
  ctx.lineWidth = 3
  ctx.strokeRect(34, 34, 332, 432)

  ctx.fillStyle = '#78613d'
  ctx.font = 'bold 16px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('FODSE / SVCE', 200, 88)

  ctx.fillStyle = '#25221c'
  ctx.font = 'bold 27px Georgia, serif'

  const words = collection.split(' ')
  let line = ''
  let y = 205

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word

    if (ctx.measureText(candidate).width > 300 && line) {
      ctx.fillText(line, 200, y)
      line = word
      y += 39
    } else {
      line = candidate
    }
  }

  if (line) ctx.fillText(line, 200, y)

  ctx.fillStyle = '#78613d'
  ctx.font = '14px monospace'
  ctx.fillText('CLASSIFIED COLLECTION', 200, 350)

  ctx.font = 'bold 20px monospace'
  ctx.fillText(
    `${String(number + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
    200,
    395,
  )

  ctx.font = '13px monospace'
  ctx.fillText(`${collections[number].length} PHOTOGRAPHS`, 200, 435)
  ctx.textAlign = 'left'

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

function createWallTexture(angles: number[]) {
  // Baked lighting and texture keep the museum walls lightweight on mobile.
  const { canvas, context: ctx } = makeCanvas(2048, 512)
  const wall = ctx.createLinearGradient(0, 0, 0, canvas.height)
  wall.addColorStop(0, '#272728')
  wall.addColorStop(0.16, '#393735')
  wall.addColorStop(0.52, '#48453f')
  wall.addColorStop(0.83, '#393733')
  wall.addColorStop(1, '#222223')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Gentle broad variations give the wall a hand-finished plaster surface.
  for (let i = 0; i < 140; i++) {
    const x = (i * 439) % canvas.width
    const y = (i * 113) % canvas.height
    const patch = ctx.createRadialGradient(x, y, 0, x, y, 65 + (i % 4) * 15)
    patch.addColorStop(0, i % 2 ? 'rgba(225,207,172,0.025)' : 'rgba(0,0,0,0.03)')
    patch.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = patch
    ctx.fillRect(x - 130, y - 130, 260, 260)
  }

  // Fine plaster grain, deterministic to avoid flicker and extra downloads.
  for (let i = 0; i < 24000; i++) {
    const x = (i * 173 + Math.floor(i / 23) * 53) % canvas.width
    const y = (i * 97 + Math.floor(i / 17) * 31) % canvas.height
    ctx.fillStyle = i % 2 ? 'rgba(244,236,216,0.018)' : 'rgba(0,0,0,0.035)'
    ctx.fillRect(x, y, 2, 1)
  }

  // Subtle spotlit pools are painted onto the walls instead of using many GPU lights.
  for (const angle of angles) {
    const x = ((angle / TAU) * canvas.width + canvas.width) % canvas.width
    for (const offset of [-canvas.width, 0, canvas.width]) {
      ctx.save()
      ctx.translate(x + offset, 115)
      ctx.scale(0.62, 1)
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 65, 205)
      glow.addColorStop(0, 'rgba(250,220,167,0.22)')
      glow.addColorStop(0.4, 'rgba(228,196,145,0.09)')
      glow.addColorStop(1, 'rgba(217,186,138,0)')
      ctx.fillStyle = glow
      ctx.fillRect(-230, -120, 460, 450)
      ctx.restore()
    }
  }

  // Quiet architectural rails and a darker skirting line.
  ctx.fillStyle = 'rgba(218,198,157,0.13)'
  ctx.fillRect(0, 22, canvas.width, 2)
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.fillRect(0, 467, canvas.width, 45)
  ctx.fillStyle = 'rgba(198,173,127,0.18)'
  ctx.fillRect(0, 467, canvas.width, 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 2
  return texture
}

function createFloorTexture() {
  const { canvas, context: ctx } = makeCanvas(1024, 1024)
  ctx.fillStyle = '#363532'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Soft tonal variation and fine stone grain are baked once.
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      ctx.fillStyle = (row + column) % 2 ? 'rgba(232,215,184,0.018)' : 'rgba(0,0,0,0.018)'
      ctx.fillRect(column * 256 + 2, row * 256 + 2, 252, 252)
    }
  }
  // Fine stone grain is baked once, so it adds no image downloads or lights.
  for (let i = 0; i < 32000; i++) {
    const x = (i * 173 + Math.floor(i / 71) * 19) % canvas.width
    const y = (i * 97 + Math.floor(i / 43) * 53) % canvas.height
    ctx.fillStyle = i % 2 ? 'rgba(226,215,190,0.035)' : 'rgba(0,0,0,0.06)'
    ctx.fillRect(x, y, 2, 1)
  }
  ctx.strokeStyle = 'rgba(8,8,8,0.28)'
  ctx.lineWidth = 2
  for (let p = 0; p <= canvas.width; p += 256) {
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, canvas.height)
    ctx.moveTo(0, p)
    ctx.lineTo(canvas.width, p)
    ctx.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

function createCeilingTexture() {
  const { canvas, context: ctx } = makeCanvas(512, 512)
  const gradient = ctx.createRadialGradient(256, 256, 10, 256, 256, 360)
  gradient.addColorStop(0, '#383735')
  gradient.addColorStop(0.7, '#2c2c2b')
  gradient.addColorStop(1, '#242424')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < 7000; i++) {
    const x = (i * 131 + Math.floor(i / 29) * 13) % canvas.width
    const y = (i * 79 + Math.floor(i / 17) * 41) % canvas.height
    ctx.fillStyle = i % 2 ? 'rgba(235,220,190,0.018)' : 'rgba(0,0,0,0.025)'
    ctx.fillRect(x, y, 2, 1)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

export default function GallerySection() {
  const mountRef = useRef<HTMLDivElement>(null)
  const navigateCollectionRef = useRef<(direction: number) => void>(() => {})
  const focusedRef = useRef<GalleryArtwork | null>(null)

  const [webglError, setWebglError] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let disposed = false
    let contextLost = false
    let renderFailed = false
    let animation: ReturnType<typeof startVisibleAnimation> | null = null
    let firstFrameRendered = false
    let renderer: THREE.WebGLRenderer | null = null
    let resizeObserver: ResizeObserver | null = null

    const geometries = new Set<THREE.BufferGeometry>()
    const materials = new Set<THREE.Material>()
    const textures = new Set<THREE.Texture>()
    const pendingImages = new Set<() => void>()
    const eventCleanup: Array<() => void> = []

    const trackGeometry = <T extends THREE.BufferGeometry>(geometry: T): T => {
      geometries.add(geometry)
      return geometry
    }

    const trackMaterial = <T extends THREE.Material>(material: T): T => {
      materials.add(material)
      return material
    }

    const trackTexture = <T extends THREE.Texture>(texture: T): T => {
      textures.add(texture)
      return texture
    }

    const addListener = <T extends Event>(
      target: EventTarget,
      type: string,
      listener: (event: T) => void,
      options?: AddEventListenerOptions,
    ) => {
      const eventListener = listener as EventListener
      target.addEventListener(type, eventListener, options)

      eventCleanup.push(() => {
        target.removeEventListener(type, eventListener, options?.capture ?? false)
      })
    }

    try {
      const scene = new THREE.Scene()
      scene.background = new THREE.Color('#101116')
      scene.fog = new THREE.Fog('#101116', 25, 52)

      const width = Math.max(mount.clientWidth, 1)
      const height = Math.max(mount.clientHeight, 1)

      const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 200)

      const webglRenderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'low-power',
        stencil: false,
        depth: true,
        failIfMajorPerformanceCaveat: false,
      })

      renderer = webglRenderer

      webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25))
      webglRenderer.setSize(width, height)
      webglRenderer.outputColorSpace = THREE.SRGBColorSpace
      webglRenderer.toneMapping = THREE.ACESFilmicToneMapping
      webglRenderer.toneMappingExposure = 1.05

      webglRenderer.domElement.style.display = 'block'
      webglRenderer.domElement.style.width = '100%'
      webglRenderer.domElement.style.height = '100%'
      webglRenderer.domElement.style.touchAction = 'pan-y'

      mount.appendChild(webglRenderer.domElement)

      const addMesh = (
        geometry: THREE.BufferGeometry,
        material: THREE.Material,
        parent: THREE.Object3D = scene,
      ) => {
        const mesh = new THREE.Mesh(
          trackGeometry(geometry),
          trackMaterial(material),
        )
        parent.add(mesh)
        return mesh
      }

      scene.add(new THREE.AmbientLight('#d8cbb2', 1.1))

      const centralLight = new THREE.PointLight('#d6b778', 42, 48)
      centralLight.position.set(0, 8, 0)
      scene.add(centralLight)

      const floor = addMesh(
        new THREE.RingGeometry(INNER_RADIUS, OUTER_RADIUS, 160),
        // Baked surface colour avoids the near-black result of an unlit floor.
        new THREE.MeshBasicMaterial({
          map: trackTexture(createFloorTexture()),
          side: THREE.DoubleSide,
        }),
      )
      floor.rotation.x = -Math.PI / 2

      for (const radius of [18.5, 22, 25.5]) {
        const ring = addMesh(
          new THREE.RingGeometry(radius - 0.025, radius + 0.025, 160),
          new THREE.MeshBasicMaterial({
            color: '#8f754a',
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
          }),
        )
        ring.rotation.x = -Math.PI / 2
        ring.position.y = 0.015
      }

      // A real ceiling surface and inset trim complete the gallery enclosure.
      const ceiling = addMesh(
        new THREE.RingGeometry(INNER_RADIUS, OUTER_RADIUS, 160),
        new THREE.MeshBasicMaterial({ map: trackTexture(createCeilingTexture()), side: THREE.DoubleSide }),
      )
      ceiling.rotation.x = Math.PI / 2
      ceiling.position.y = 7

      for (const radius of [INNER_RADIUS + 0.35, OUTER_RADIUS - 0.35]) {
        const trim = addMesh(
          new THREE.RingGeometry(radius - 0.035, radius + 0.035, 160),
          new THREE.MeshBasicMaterial({ color: '#a1844e', transparent: true, opacity: 0.48, side: THREE.DoubleSide }),
        )
        trim.rotation.x = Math.PI / 2
        trim.position.y = 6.98
      }

      // IMPORTANT: use the independent count for each circular wall.
      const outerAngles = Array.from(
        { length: outerEntries.length },
        (_, index) => index * outerStep,
      )

      const innerAngles = Array.from(
        { length: innerArtworks.length },
        (_, index) => index * innerStep,
      )

      const outerWallTexture = trackTexture(createWallTexture(outerAngles))
      const innerWallTexture = trackTexture(createWallTexture(innerAngles))

      const outerWall = addMesh(
        new THREE.CylinderGeometry(OUTER_RADIUS, OUTER_RADIUS, 7, 180, 1, true),
        new THREE.MeshBasicMaterial({
          map: outerWallTexture,
          side: THREE.BackSide,
        }),
      )
      outerWall.position.y = 3.5

      const innerWall = addMesh(
        new THREE.CylinderGeometry(INNER_RADIUS, INNER_RADIUS, 7, 180, 1, true),
        new THREE.MeshBasicMaterial({
          map: innerWallTexture,
          side: THREE.FrontSide,
        }),
      )
      innerWall.position.y = 3.5

      const { canvas: spotCanvas, context: spotCtx } = makeCanvas(128, 128)
      const spotGradient = spotCtx.createRadialGradient(64, 64, 2, 64, 64, 62)

      spotGradient.addColorStop(0, 'rgba(220,190,125,0.28)')
      spotGradient.addColorStop(0.45, 'rgba(190,155,95,0.12)')
      spotGradient.addColorStop(1, 'rgba(190,155,95,0)')

      spotCtx.fillStyle = spotGradient
      spotCtx.fillRect(0, 0, 128, 128)

      const spotTexture = trackTexture(new THREE.CanvasTexture(spotCanvas))
      const spotGeometry = trackGeometry(new THREE.PlaneGeometry(4.8, 3.4))
      const spotMaterial = trackMaterial(new THREE.MeshBasicMaterial({
        map: spotTexture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }))

      const lampGeometry = trackGeometry(new THREE.CircleGeometry(0.16, 16))
      const lampMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: '#f4d49a', side: THREE.DoubleSide }))
      const lampTrimGeometry = trackGeometry(new THREE.RingGeometry(0.16, 0.23, 16))
      const lampTrimMaterial = trackMaterial(new THREE.MeshBasicMaterial({ color: '#8c774e', side: THREE.DoubleSide }))

      const addSpot = (angle: number, radius: number) => {
        const spot = new THREE.Mesh(spotGeometry, spotMaterial)
        spot.rotation.x = -Math.PI / 2
        spot.position.set(
          Math.sin(angle) * radius,
          0.025,
          Math.cos(angle) * radius,
        )
        scene.add(spot)

        // The small warm downlight is geometry, not a per-picture dynamic light.
        const fixtureRadius = radius > 22 ? radius - 0.9 : radius + 0.9
        const x = Math.sin(angle) * fixtureRadius
        const z = Math.cos(angle) * fixtureRadius
        const lamp = new THREE.Mesh(lampGeometry, lampMaterial)
        lamp.rotation.x = Math.PI / 2
        lamp.position.set(x, 6.97, z)
        scene.add(lamp)
        const rim = new THREE.Mesh(lampTrimGeometry, lampTrimMaterial)
        rim.rotation.x = Math.PI / 2
        rim.position.set(x, 6.96, z)
        scene.add(rim)
      }

      const clickablePrints: {
        object: THREE.Group
        artwork: GalleryArtwork
      }[] = []

      const textureQueue: Array<{ angle: number; object: THREE.Group; load: () => void }> = []
      const compact = mount.clientWidth < 768
      const textureSize = compact ? 800 : 1200
      const maxTextureLoads = compact ? 2 : 3
      let activeTextureLoads = 0

      const getArtworkTexture = (artwork: GalleryArtwork, angle: number, object: THREE.Group) => {
        const placeholder = trackTexture(createPlaceholderTexture(artwork))
        textureQueue.push({ angle, object, load: () => {
          const image = new Image()
          image.decoding = 'async'
          image.fetchPriority = 'low'
          const url = artwork.image.replace('/images/gallery/', `/images/gallery/v1-${textureSize}/`)
          const complete = () => {
            clearTimeout(timeout)
            image.onload = null
            image.onerror = null
            pendingImages.delete(cancel)
            activeTextureLoads -= 1
          }
          const cancel = () => {
            complete()
            image.removeAttribute('src')
          }
          const fail = () => {
            cancel()
            console.warn(`ETE 007 gallery: Could not load ${url}`)
          }
          const timeout = setTimeout(fail, 30000)
          pendingImages.add(cancel)
          image.onerror = fail
          image.onload = () => {
            complete()
            const texture = trackTexture(new THREE.Texture(image))
            texture.colorSpace = THREE.SRGBColorSpace
            texture.anisotropy = 2
            texture.needsUpdate = true
            const mesh = object.children[1] as THREE.Mesh
            const material = mesh.material as THREE.MeshBasicMaterial
            material.map = texture
            material.needsUpdate = true
            placeholder.dispose()
            textures.delete(placeholder)
          }
          image.src = url
        } })
        return placeholder
      }

      const frameGeometry = trackGeometry(new THREE.BoxGeometry(3.65, 2.55, 0.18))
      const frameMaterial = trackMaterial(new THREE.MeshStandardMaterial({
        color: '#423323',
        metalness: 0.22,
        roughness: 0.66,
      }))
      const printGeometry = trackGeometry(new THREE.PlaneGeometry(3.43, 2.33))
      const goldFrameMaterial = trackMaterial(new THREE.MeshStandardMaterial({
        color: '#b09660', metalness: 0.65, roughness: 0.4,
      }))
      const shadowGeometry = trackGeometry(new THREE.PlaneGeometry(3.82, 2.72))
      const shadowMaterial = trackMaterial(new THREE.MeshBasicMaterial({
        color: '#080707', transparent: true, opacity: 0.18, depthWrite: false,
      }))
      const horizontalTrim = trackGeometry(new THREE.BoxGeometry(3.57, 0.035, 0.025))
      const verticalTrim = trackGeometry(new THREE.BoxGeometry(0.035, 2.43, 0.025))

      const hangArtwork = (
        artwork: GalleryArtwork,
        angle: number,
        radius: number,
        facesOutward: boolean,
      ) => {
        const group = new THREE.Group()

        const frame = new THREE.Mesh(frameGeometry, frameMaterial)
        const placeholder = getArtworkTexture(artwork, angle, group)

        const printMaterial = trackMaterial(
  new THREE.MeshBasicMaterial({
    map: placeholder,
    toneMapped: false,
  }),
)
        const print = new THREE.Mesh(printGeometry, printMaterial)

        print.position.z = 0.096
        // Keep the print as child 1: asynchronous texture replacement relies on it.
        group.add(frame, print)
        // Shared shadow geometry adds depth without dynamic shadow maps.
        const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial)
        shadow.position.set(0.04, -0.05, -0.095)
        group.add(shadow)
        for (const y of [-1.21, 1.21]) {
          const trim = new THREE.Mesh(horizontalTrim, goldFrameMaterial)
          trim.position.set(0, y, 0.102)
          group.add(trim)
        }
        for (const x of [-1.77, 1.77]) {
          const trim = new THREE.Mesh(verticalTrim, goldFrameMaterial)
          trim.position.set(x, 0, 0.102)
          group.add(trim)
        }

        group.position.set(
          Math.sin(angle) * radius,
          3.25,
          Math.cos(angle) * radius,
        )
        group.rotation.y = facesOutward ? angle : angle + Math.PI
        scene.add(group)

        clickablePrints.push({ object: group, artwork })
        addSpot(angle, radius)
      }

      const boardGeometry = trackGeometry(new THREE.PlaneGeometry(2.6, 3.25))

      const hangBoard = (
        texture: THREE.Texture,
        angle: number,
        radius: number,
        facesOutward: boolean,
      ) => {
        const group = new THREE.Group()
        const boardMaterial = trackMaterial(
          new THREE.MeshBasicMaterial({ map: texture }),
        )

        group.add(new THREE.Mesh(boardGeometry, boardMaterial))
        group.position.set(
          Math.sin(angle) * radius,
          3.25,
          Math.cos(angle) * radius,
        )
        group.rotation.y = facesOutward ? angle : angle + Math.PI

        scene.add(group)
        addSpot(angle, radius)
      }

      const boardTextures = collectionNames.map((name, index) =>
        trackTexture(createBoardTexture(name, index, collectionNames.length)),
      )

      // Outer wall: 26 photographs and 3 collection boards.
      outerEntries.forEach((entry, index) => {
        const angle = index * outerStep

        if (entry.type === 'board') {
          hangBoard(
            boardTextures[entry.collectionIndex],
            angle,
            OUTER_RADIUS - 0.16,
            false,
          )
        } else {
          hangArtwork(
            entry.artwork,
            angle,
            OUTER_RADIUS - 0.16,
            false,
          )
        }
      })

      // Inner wall: 26 remaining photographs, spread across a full circle.
      innerArtworks.forEach((artwork, index) => {
        const angle = index * innerStep

        hangArtwork(
          artwork,
          angle,
          INNER_RADIUS + 0.16,
          true,
        )
      })

      const raycaster = new THREE.Raycaster()
      const pointer = new THREE.Vector2()
      const clickableObjects = clickablePrints.map((item) => item.object)

      // Camera angles are offset by 90 degrees from the wall slot angles.
      const boardApproach = Math.PI / 2 + 0.3
      let goal = -boardApproach
      let current = -boardApproach
      let focus: THREE.Group | null = null

      let dragStartX = 0
      let previousX = 0
      let dragDistance = 0
      let dragging = false

      const targetPosition = new THREE.Vector3()
      const targetLook = new THREE.Vector3()
      const currentPosition = new THREE.Vector3()
      const currentLook = new THREE.Vector3()

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const setFocus = (
  selected: (typeof clickablePrints)[number] | null,
) => {
  if (!selected) {
    focus = null
    focusedRef.current = null
    return
  }

  focus = selected.object
  focusedRef.current = selected.artwork
}

      const collectionAtGoal = () => {
        const angle = ((goal + boardApproach) % TAU + TAU) % TAU
        const slot = Math.floor((angle + 0.00001) / outerStep) % outerEntries.length
        let index = 0
        for (let i = 0; i < collectionStartSlots.length; i++) {
          if (slot >= collectionStartSlots[i]) index = i
        }
        return index
      }

      const walk = (distance: number) => {
        setFocus(null)
        goal += distance
      }

      const nextCollection = (direction: number) => {
        const nextIndex = (collectionAtGoal() + direction + collections.length) % collections.length
        const destination = collectionStartSlots[nextIndex] * outerStep - boardApproach
        const forward = ((destination - goal) % TAU + TAU) % TAU
        const distance = direction > 0 ? forward : (forward === 0 ? 0 : forward - TAU)
        walk(distance)
      }

      navigateCollectionRef.current = nextCollection

      const pick = (event: PointerEvent) => {
        const rect = webglRenderer.domElement.getBoundingClientRect()
        if (!rect.width || !rect.height) return null

        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

        raycaster.setFromCamera(pointer, camera)

        const intersections = raycaster.intersectObjects(clickableObjects, true)
        if (!intersections.length) return null

        let selectedObject: THREE.Object3D | null = intersections[0].object

        while (
          selectedObject &&
          !clickablePrints.some((item) => item.object === selectedObject)
        ) {
          selectedObject = selectedObject.parent
        }

        return clickablePrints.find((item) => item.object === selectedObject) ?? null
      }

      const closeFocus = () => setFocus(null)

      const walkWithoutClearing = (distance: number) => {
        goal += distance
      }

      const onPointerDown = (event: PointerEvent) => {
        if (event.button !== 0) return

        dragging = true
        dragStartX = event.clientX
        previousX = event.clientX
        dragDistance = 0

        try {
          webglRenderer.domElement.setPointerCapture(event.pointerId)
        } catch {
          // Pointer capture is optional.
        }
      }

      const onPointerMove = (event: PointerEvent) => {
        if (dragging) {
          const delta = event.clientX - previousX
          previousX = event.clientX
          dragDistance = Math.max(
            dragDistance,
            Math.abs(event.clientX - dragStartX),
          )

          if (dragDistance > 6) {
            if (focus) setFocus(null)
            walkWithoutClearing(-delta * 0.003)
          }
        }

        const selected = pick(event)

        webglRenderer.domElement.style.cursor = dragging
          ? 'grabbing'
          : selected
            ? 'pointer'
            : 'grab'
      }

      const finishPointer = (event: PointerEvent, allowClick: boolean) => {
        if (!dragging) return

        dragging = false

        try {
          if (webglRenderer.domElement.hasPointerCapture(event.pointerId)) {
            webglRenderer.domElement.releasePointerCapture(event.pointerId)
          }
        } catch {
          // Ignore capture-release errors after browser cancellation.
        }

        if (allowClick && dragDistance <= 6) {
          const selected = pick(event)

          if (selected) {
            if (focusedRef.current?.code === selected.artwork.code) {
              setFocus(null)
            } else {
              setFocus(selected)
            }
          }
        }

        dragDistance = 0
      }

      const onPointerUp = (event: PointerEvent) => finishPointer(event, true)
      const onPointerCancel = (event: PointerEvent) => finishPointer(event, false)

      const onWheel = (event: WheelEvent) => {
        event.preventDefault()
        walk(
          (event.deltaY + event.deltaX) *
          (event.deltaMode ? 16 : 1) *
          0.0009,
        )
      }

      const onKeyDown = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement | null
        const isTyping =
          target?.tagName === 'INPUT' ||
          target?.tagName === 'TEXTAREA' ||
          target?.isContentEditable

        if (isTyping) return

        if (event.key === 'Escape') closeFocus()
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') walk(0.2)
        if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') walk(-0.2)
      }

      const resize = () => {
        if (disposed) return

        const w = mount.clientWidth
        const h = mount.clientHeight
        if (!w || !h) return

        camera.aspect = w / h
        camera.fov = w < 600 ? 78 : 58
        camera.updateProjectionMatrix()

        webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25))
        webglRenderer.setSize(w, h, false)
      }

      const onContextLost = (event: Event) => {
        event.preventDefault()
        contextLost = true
        animation?.refresh()
        setWebglError(true)
        console.warn('ETE 007 gallery: WebGL context lost.')
      }

      // Rendering is capped at approximately 45 FPS.
      const FRAME_INTERVAL = 1000 / 45
      let lastFrameTime = 0
      let lastRenderTime = 0

      const animate = (timestamp: number) => {
        if (timestamp - lastRenderTime < FRAME_INTERVAL) return

        const delta = lastFrameTime
          ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
          : 1 / 45

        lastFrameTime = timestamp
        lastRenderTime = timestamp

        const easing = reducedMotion ? 1 : 1 - Math.exp(-delta * 5)

        current += (goal - current) * easing
        const angle = -current

        if (focus) {
          const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(focus.quaternion)
          const position = focus.position

          targetPosition.copy(position).addScaledVector(
            normal,
            mount.clientWidth < 600 ? 6 : 4.3,
          )

          targetLook.copy(position)
          targetLook.y -= 0.2
        } else {
          const radius = 22

          targetPosition.set(
            radius * Math.cos(angle),
            3.1,
            radius * Math.sin(angle),
          )

          targetLook.set(
            targetPosition.x + 10 * Math.sin(angle) + 1.2 * Math.cos(angle),
            2.9,
            targetPosition.z - 10 * Math.cos(angle) + 1.2 * Math.sin(angle),
          )
        }

        if (currentPosition.lengthSq() === 0) {
          currentPosition.copy(targetPosition)
          currentLook.copy(targetLook)
        } else {
          currentPosition.lerp(targetPosition, easing)
          currentLook.lerp(targetLook, easing)
        }

        camera.position.copy(currentPosition)
        camera.lookAt(currentLook)

        try {
          webglRenderer.render(scene, camera)
          // Prepare the focused print and the artwork near the camera's destination.
          // A stationary visitor should never download the entire exhibition.
          if (activeTextureLoads < maxTextureLoads && textureQueue.length) {
            const destination = goal + Math.PI / 2 + 0.45
            const distance = (angle: number) => Math.acos(Math.cos(angle - destination))
            const nearby = textureQueue
              .filter((request) => request.object === focus || distance(request.angle) < 0.95)
              .sort((a, b) => (a.object === focus ? -1 : distance(a.angle)) -
                (b.object === focus ? -1 : distance(b.angle)))
            for (const request of nearby.slice(0, maxTextureLoads - activeTextureLoads)) {
              textureQueue.splice(textureQueue.indexOf(request), 1)
              activeTextureLoads += 1
              request.load()
            }
          }
          if (!firstFrameRendered) {
            firstFrameRendered = true
            setSceneReady(true)
          }
        } catch (error) {
          console.error('ETE 007 gallery rendering failed:', error)
          renderFailed = true
          setWebglError(true)
        }
      }

      const onContextRestored = () => {
        if (disposed) return

        contextLost = false
        resize()

        renderFailed = false
        setWebglError(false)
        animation?.refresh()

        console.info('ETE 007 gallery: WebGL context restored.')
      }

      addListener(webglRenderer.domElement, 'webglcontextlost', onContextLost)
      addListener(webglRenderer.domElement, 'webglcontextrestored', onContextRestored)

      addListener(webglRenderer.domElement, 'pointerdown', onPointerDown)
      addListener(webglRenderer.domElement, 'pointermove', onPointerMove)
      addListener(webglRenderer.domElement, 'pointerup', onPointerUp)
      addListener(webglRenderer.domElement, 'pointercancel', onPointerCancel)
      addListener(webglRenderer.domElement, 'wheel', onWheel, { passive: false })
      addListener(window, 'keydown', onKeyDown)

      animation = startVisibleAnimation(
        mount,
        animate,
        () => !contextLost && !renderFailed,
        () => { lastFrameTime = 0; lastRenderTime = 0 },
      )

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(mount)
      } else {
        addListener(window, 'resize', resize)
      }

      resize()

    } catch (error) {
      console.error('ETE 007 gallery initialisation failed:', error)
      setWebglError(true)
    }

    return () => {
      disposed = true
      animation?.dispose()
      resizeObserver?.disconnect()

      eventCleanup.forEach((cleanup) => cleanup())
      pendingImages.forEach((cancel) => cancel())

      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())

      if (renderer) {
        renderer.dispose()
        renderer.domElement.remove()
      }

      focusedRef.current = null
      navigateCollectionRef.current = () => {}
      
    }
  }, [attempt])

  const changeCollection = (direction: number) => {
    navigateCollectionRef.current(direction)
  }

  

  return (
    <section className="gallery-section">
      <div className="gallery-heading">
        <span className="gallery-eyebrow">07 / VISUAL INTELLIGENCE ARCHIVE</span>
        <h2>
          THE <span>GALLERY</span>
        </h2>
        <p>
          A collection of moments, minds and missions. Explore the story behind ETE 007.
        </p>
      </div>

      <div className="gallery-stage">
        <div
          className="gallery-scene"
          ref={mountRef}
          aria-label="Interactive circular ETE 007 exhibition with 52 photographs across three collections. Drag or scroll to explore and select an artwork."
        />

        {!sceneReady && !webglError && (
          <div className="gallery-loading gallery-loading-overlay" role="status">
            <span className="gallery-loading-spinner" aria-hidden="true" />
            <span>Preparing the gallery...</span>
          </div>
        )}

        {webglError && (
          <div className="gallery-error" role="status">
            <span>3D EXHIBITION UNAVAILABLE</span>
            <p>The 3D gallery could not display on this device.</p>
            <a href={collections[0][0].image} target="_blank" rel="noopener noreferrer">View an exhibition photo</a>
            <button type="button" onClick={() => {
              setSceneReady(false)
              setWebglError(false)
              setAttempt((previous) => previous + 1)
            }}>Retry 3D gallery</button>
          </div>
        )}

        <div className="gallery-scene-overlay">
          <span>ETE 007 — CLASSIFIED EXHIBITION</span>
          <span>DRAG / SCROLL TO EXPLORE</span>
        </div>

        <div className="gallery-mobile-hint" aria-label="Swipe left or right to explore. Tap a photo to view it.">
          <span className="gallery-mobile-hint-arrows" aria-hidden="true">‹ <span>↔</span> ›</span>
          <span>SWIPE LEFT OR RIGHT <b>·</b> TAP A PHOTO</span>
        </div>

        <button className="gallery-arrow gallery-arrow-left"
          type="button"
          aria-label="Previous collection"
          disabled={webglError || !sceneReady}
          onClick={() => changeCollection(-1)}
        >
          <ChevronLeft size={22} />
        </button>

        <button className="gallery-arrow gallery-arrow-right"
          type="button"
          aria-label="Next collection"
          disabled={webglError || !sceneReady}
          onClick={() => changeCollection(1)}
        >
          <ChevronRight size={22} />
        </button>

        
      </div>

      <div className="gallery-footer">
        
      </div>
    </section>
  )
}


