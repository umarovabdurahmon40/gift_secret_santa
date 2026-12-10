import gsap from 'gsap'
import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createFlower, particleDensity } from '../lib/flowerGeometry'

const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aOutward;
  attribute float aWeight;

  varying vec3 vColor;
  varying float vAlpha;

  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uBurst;
  uniform float uAssemble;
  uniform float uPixelRatio;
  uniform float uReduced;

  void main() {
    vec3 pos = position;
    float motion = 1.0 - uReduced;

    pos += aOutward * uAssemble * (1.05 + aPhase * 0.08);

    float breathe = sin(uTime * 1.15 + aPhase) * 0.014 * motion;
    pos += aOutward * breathe;

    float sway = sin(uTime * 0.55 + position.y * 0.35) * 0.04 * motion;
    float height = clamp(position.y + 1.55, 0.0, 2.4);
    pos.x += sway * height * 0.16;
    pos.z += cos(uTime * 0.42 + aPhase) * 0.018 * height * motion;

    pos += aOutward * uBurst * (0.42 + length(position.xz) * 0.7);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vec4 clip = projectionMatrix * mvPosition;
    vec2 ndc = clip.xy / max(clip.w, 0.0001);
    vec2 delta = ndc - uPointer;
    float dist = length(delta);
    float influence = smoothstep(0.46, 0.02, dist) * uPointerActive * aWeight * motion;
    vec2 dir = dist > 0.0008 ? delta / dist : vec2(0.0);
    mvPosition.xy += dir * influence * 0.34;

    gl_Position = projectionMatrix * mvPosition;
    float depth = max(0.35, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPixelRatio * (168.0 / depth), 1.0, 12.0);

    vColor = aColor;
    vAlpha = (1.0 - smoothstep(0.08, 0.92, uAssemble)) * 0.94;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 point = gl_PointCoord - vec2(0.5);
    float dist = length(point);
    if (dist > 0.5) discard;
    float alpha = smoothstep(0.5, 0.08, dist) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`

type Props = {
  className?: string
}

export function ParticleFlower({ className = '' }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const density = particleDensity()
    const flower = createFlower(density)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30)
    camera.position.set(0.12, 0.42, 4.35)

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    })
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, density < 1 ? 1.5 : 1.75))
    const canvas = renderer.domElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    canvas.style.touchAction = 'none'
    canvas.style.cursor = 'pointer'
    canvas.setAttribute('aria-label', 'A flower made of particles. Tap or click it.')
    mount.appendChild(canvas)

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(flower.positions, 3))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(flower.colors, 3))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(flower.sizes, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(flower.phases, 1))
    geometry.setAttribute('aOutward', new THREE.BufferAttribute(flower.outwards, 3))
    geometry.setAttribute('aWeight', new THREE.BufferAttribute(flower.weights, 1))

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(4, 4) },
      uPointerActive: { value: 0 },
      uBurst: { value: 0 },
      uAssemble: { value: reduced ? 0 : 1 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uReduced: { value: reduced ? 1 : 0 },
    }

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      toneMapped: false,
    })

    const points = new THREE.Points(geometry, material)
    const group = new THREE.Group()
    group.add(points)
    scene.add(group)

    const pointer = new THREE.Vector2(0, 0)
    let bursting = false
    let pointerDown = false
    let downX = 0
    let downY = 0

    const fit = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      const portrait = width / height < 0.92
      camera.position.z = portrait ? 5.35 : 4.35
      camera.position.y = portrait ? 0.18 : 0.42
      camera.lookAt(0, portrait ? -0.18 : -0.08, 0)
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      uniforms.uPixelRatio.value = renderer.getPixelRatio()
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(mount)

    if (!reduced) {
      gsap.to(uniforms.uAssemble, {
        value: 0,
        duration: 2.15,
        ease: 'power3.out',
      })
    }

    const burst = () => {
      if (bursting || reduced) return
      bursting = true
      gsap
        .timeline({ onComplete: () => { bursting = false } })
        .to(uniforms.uBurst, { value: 1, duration: 0.42, ease: 'power2.out' })
        .to(uniforms.uBurst, { value: 0, duration: 1.2, ease: 'power3.inOut' })
      gsap.fromTo(
        group.scale,
        { x: 1, y: 1, z: 1 },
        { x: 1.035, y: 1.035, z: 1.035, duration: 0.28, yoyo: true, repeat: 1, ease: 'power2.out' },
      )
    }

    const setPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      uniforms.uPointer.value.set(x, y)
      uniforms.uPointerActive.value = 1
      pointer.set(x, y)
    }

    const onPointerDown = (event: PointerEvent) => {
      pointerDown = true
      downX = event.clientX
      downY = event.clientY
      setPointer(event)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' && !pointerDown) return
      setPointer(event)
    }

    const onPointerUp = (event: PointerEvent) => {
      const moved = (event.clientX - downX) ** 2 + (event.clientY - downY) ** 2
      pointerDown = false
      if (moved < 100) burst()
      if (event.pointerType === 'touch') uniforms.uPointerActive.value = 0
    }

    const onPointerLeave = () => {
      pointerDown = false
      uniforms.uPointerActive.value = 0
      pointer.set(0, 0)
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointercancel', onPointerLeave)

    renderer.setAnimationLoop((time) => {
      uniforms.uTime.value = time * 0.001
      const follow = reduced ? 0 : 0.045
      group.rotation.y += (pointer.x * 0.22 - group.rotation.y) * follow
      group.rotation.x += (pointer.y * -0.12 - group.rotation.x) * follow
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointercancel', onPointerLeave)
      gsap.killTweensOf(uniforms.uAssemble)
      gsap.killTweensOf(uniforms.uBurst)
      gsap.killTweensOf(group.scale)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      mount.removeChild(canvas)
    }
  }, [reduced])

  return <div ref={mountRef} className={className} />
}
