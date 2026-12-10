import * as THREE from 'three'

export type FlowerData = {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
  phases: Float32Array
  outwards: Float32Array
  weights: Float32Array
  count: number
}

type Particle = {
  x: number
  y: number
  z: number
  color: THREE.Color
  size: number
  phase: number
  ox: number
  oy: number
  oz: number
  weight: number
}

const CREAM = new THREE.Color('#f4e7d8')
const ROSE = new THREE.Color('#c9a397')
const CHAMPAGNE = new THREE.Color('#e6d3a8')
const GOLD = new THREE.Color('#c6a15b')
const BLUSH = new THREE.Color('#ddc2b6')
const LEAF = new THREE.Color('#788675')
const LEAF_DEEP = new THREE.Color('#5d6b58')
const STEM = new THREE.Color('#6d7b66')

export function particleDensity() {
  const narrow = window.matchMedia('(max-width: 760px)').matches
  const cores = navigator.hardwareConcurrency || 8
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  if (narrow || cores <= 4 || memory <= 4) return 0.45
  return 1
}

export function createFlower(density: number): FlowerData {
  const particles: Particle[] = []

  addBloom(particles, density)
  addCenter(particles, density)
  addStem(particles, density)
  addLeaf(particles, density, { x: -0.02, y: -0.42, z: 0.02 }, 0.85, 0.42, 1)
  addLeaf(particles, density, { x: 0.1, y: -0.78, z: -0.02 }, -2.15, 0.5, 0.86)
  addLeaf(particles, density, { x: 0.02, y: -1.05, z: 0.03 }, 2.4, 0.35, 0.62)

  particles.sort((a, b) => a.z - b.z)

  const count = particles.length
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const outwards = new Float32Array(count * 3)
  const weights = new Float32Array(count)

  particles.forEach((particle, index) => {
    positions[index * 3] = particle.x
    positions[index * 3 + 1] = particle.y
    positions[index * 3 + 2] = particle.z
    colors[index * 3] = particle.color.r
    colors[index * 3 + 1] = particle.color.g
    colors[index * 3 + 2] = particle.color.b
    sizes[index] = particle.size
    phases[index] = particle.phase
    outwards[index * 3] = particle.ox
    outwards[index * 3 + 1] = particle.oy
    outwards[index * 3 + 2] = particle.oz
    weights[index] = particle.weight
  })

  return { positions, colors, sizes, phases, outwards, weights, count }
}

function addBloom(particles: Particle[], density: number) {
  const layers = [
    { petals: 6, baseR: 0.02, tipR: 0.34, spread: 0.28, arch: 0.3, curl: 0.02, cup: 0.08, baseY: 0.2, samples: 260, warmth: 0.72 },
    { petals: 8, baseR: 0.03, tipR: 0.58, spread: 0.36, arch: 0.28, curl: 0.1, cup: 0.1, baseY: 0.12, samples: 380, warmth: 0.5 },
    { petals: 11, baseR: 0.05, tipR: 0.9, spread: 0.4, arch: 0.18, curl: 0.26, cup: 0.12, baseY: 0.04, samples: 460, warmth: 0.28 },
    { petals: 9, baseR: 0.06, tipR: 1.12, spread: 0.34, arch: 0.08, curl: 0.42, cup: 0.08, baseY: -0.02, samples: 340, warmth: 0.12 },
  ]

  for (const layer of layers) {
    for (let petal = 0; petal < layer.petals; petal += 1) {
      const angle = (petal / layer.petals) * Math.PI * 2 + layer.warmth
      const count = Math.round(layer.samples * density)
      for (let sample = 0; sample < count; sample += 1) {
        const t = clamp01(Math.random())
        const across = Math.random() * 2 - 1
        const profile = Math.sin(Math.PI * t) ** 0.62
        const span = across * profile
        const theta = angle + span * layer.spread
        const radius = layer.baseR + Math.pow(t, 0.92) * (layer.tipR - layer.baseR)
        const arch = Math.sin(Math.PI * t) * layer.arch
        const curl = Math.pow(t, 2.05) * layer.curl
        const cup = Math.abs(span) * layer.cup
        const x = Math.cos(theta) * radius
        const z = Math.sin(theta) * radius * 0.92
        const y = layer.baseY + arch - curl - cup

        const color = CREAM.clone()
        color.lerp(ROSE, (1 - t) * 0.35 + layer.warmth * 0.55)
        color.lerp(BLUSH, Math.abs(span) * 0.28)
        if (t > 0.72) color.lerp(CREAM, 0.45)
        if (Math.random() < 0.07) color.lerp(CHAMPAGNE, 0.75)
        color.offsetHSL(0, (Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04)

        push(particles, x, y, z, color, 1.15 + (1 - t) * 0.7, 1, bloomCenterY)
      }
    }
  }

  const sepalCount = Math.round(140 * density)
  for (let petal = 0; petal < 5; petal += 1) {
    const angle = (petal / 5) * Math.PI * 2 + 0.4
    for (let sample = 0; sample < sepalCount; sample += 1) {
      const t = Math.random()
      const across = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 0.7
      const theta = angle + across * 0.22
      const radius = 0.05 + t * 0.32
      const x = Math.cos(theta) * radius
      const z = Math.sin(theta) * radius
      const y = 0.02 - t * 0.16 - Math.abs(across) * 0.04
      const color = LEAF.clone().lerp(LEAF_DEEP, t * 0.45)
      color.offsetHSL(0, 0, (Math.random() - 0.5) * 0.04)
      push(particles, x, y, z, color, 1.35, 0.55, bloomCenterY)
    }
  }
}

const bloomCenterY = 0.16

function addCenter(particles: Particle[], density: number) {
  const disc = Math.round(980 * density)
  for (let index = 0; index < disc; index += 1) {
    const radius = Math.pow(Math.random(), 0.55) * 0.16
    const angle = Math.random() * Math.PI * 2
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius * 0.9
    const y = bloomCenterY + 0.06 + (1 - radius / 0.16) * 0.08 * Math.random()
    const color = GOLD.clone().lerp(CHAMPAGNE, Math.random() * 0.65)
    color.offsetHSL(0, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.06)
    push(particles, x, y, z, color, 1.05 + Math.random() * 0.7, 0.85, bloomCenterY)
  }

  const stamens = Math.round(280 * density)
  for (let index = 0; index < stamens; index += 1) {
    const angle = Math.random() * Math.PI * 2
    const height = Math.random()
    const radius = (0.03 + Math.random() * 0.09) * (0.35 + height)
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    const y = bloomCenterY + 0.1 + height * 0.16
    const color = height > 0.72 ? GOLD.clone() : CHAMPAGNE.clone()
    push(particles, x, y, z, color, height > 0.72 ? 1.7 : 0.9, 1.1, bloomCenterY)
  }
}

function addStem(particles: Particle[], density: number) {
  const count = Math.round(2400 * density)
  for (let index = 0; index < count; index += 1) {
    const t = Math.random()
    const y = -1.48 + t * 1.52
    const bend = Math.sin(t * Math.PI) * 0.11
    const radius = 0.03 * (1.15 - t * 0.4)
    const angle = Math.random() * Math.PI * 2
    const x = Math.cos(angle) * radius + bend
    const z = Math.sin(angle) * radius * 0.62
    const color = STEM.clone().lerp(LEAF_DEEP, Math.random() * 0.35)
    color.offsetHSL(0, 0, (Math.random() - 0.5) * 0.05)
    const outward = normalize(Math.cos(angle), 0.05, Math.sin(angle))
    particles.push({
      x,
      y,
      z,
      color,
      size: 1.7,
      phase: Math.random() * Math.PI * 2,
      ox: outward.x,
      oy: outward.y,
      oz: outward.z,
      weight: 0.22,
    })
  }
}

function addLeaf(
  particles: Particle[],
  density: number,
  origin: { x: number; y: number; z: number },
  yaw: number,
  pitch: number,
  scale: number,
) {
  const count = Math.round(620 * density)
  const cosYaw = Math.cos(yaw)
  const sinYaw = Math.sin(yaw)
  const cosPitch = Math.cos(pitch)
  const sinPitch = Math.sin(pitch)

  for (let index = 0; index < count; index += 1) {
    const t = Math.random()
    const profile = Math.sin(Math.PI * t) ** 0.58
    const across = (Math.random() * 2 - 1) * profile
    const localX = across * 0.2 * scale
    const localZ = (t - 0.08) * 0.78 * scale
    const localY = Math.sin(t * Math.PI) * 0.035 * scale - Math.abs(across) * 0.05 * scale

    const pitchedY = localY * cosPitch - localZ * sinPitch
    const pitchedZ = localY * sinPitch + localZ * cosPitch
    const x = origin.x + localX * cosYaw + pitchedZ * sinYaw
    const z = origin.z - localX * sinYaw + pitchedZ * cosYaw
    const y = origin.y + pitchedY

    const color = LEAF.clone().lerp(new THREE.Color('#a3b09a'), (1 - Math.abs(across)) * 0.35)
    if (Math.abs(across) > 0.72) color.lerp(LEAF_DEEP, 0.25)
    color.offsetHSL((Math.random() - 0.5) * 0.02, 0, (Math.random() - 0.5) * 0.04)

    const outward = normalize(x - origin.x, (y - origin.y) * 0.35, z - origin.z)
    particles.push({
      x,
      y,
      z,
      color,
      size: 1.35,
      phase: Math.random() * Math.PI * 2,
      ox: outward.x,
      oy: outward.y,
      oz: outward.z,
      weight: 0.7,
    })
  }
}

function push(
  particles: Particle[],
  x: number,
  y: number,
  z: number,
  color: THREE.Color,
  size: number,
  weight: number,
  centerY: number,
) {
  const jitter = 0.012
  const px = x + (Math.random() - 0.5) * jitter
  const py = y + (Math.random() - 0.5) * jitter
  const pz = z + (Math.random() - 0.5) * jitter
  const outward = normalize(px, py - centerY, pz)
  particles.push({
    x: px,
    y: py,
    z: pz,
    color,
    size,
    phase: Math.random() * Math.PI * 2,
    ox: outward.x,
    oy: outward.y,
    oz: outward.z,
    weight,
  })
}

function normalize(x: number, y: number, z: number) {
  const length = Math.hypot(x, y, z) || 1
  return { x: x / length, y: y / length, z: z / length }
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}
