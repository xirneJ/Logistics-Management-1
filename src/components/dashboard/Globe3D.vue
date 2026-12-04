<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { mapNodeMap, mapNodes, mapRoutes } from '@/mock'
import { useAppStore } from '@/stores/app'

const container = ref<HTMLDivElement>()
const failed = ref(false)
const appStore = useAppStore()

const RADIUS = 1.05

interface Traveler {
  mesh: THREE.Mesh
  curve: THREE.QuadraticBezierCurve3
  offset: number
  speed: number
}

let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let renderer: THREE.WebGLRenderer | null = null
let globe: THREE.Group | null = null
let coreMesh: THREE.Mesh | null = null
let gridLines: THREE.LineSegments | null = null
let observer: ResizeObserver | null = null
let raf = 0
let clock: THREE.Clock | null = null
const travelers: Traveler[] = []
const markers: { mesh: THREE.Mesh; ring: THREE.Mesh; seed: number }[] = []
const pointer = { x: 0, y: 0 }

/** 经纬度 -> 三维坐标 */
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lng + 180) * Math.PI) / 180
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

/** 点阵球体（科技地球） */
function createDotSphere(): THREE.Points {
  const count = 3000
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const inner = new THREE.Color('#55a5b3')
  const outer = new THREE.Color('#c4e3e6')

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const radius = RADIUS * (Math.random() * 0.006 + 0.997)
    positions[i * 3] = Math.cos(theta) * r * radius
    positions[i * 3 + 1] = y * radius
    positions[i * 3 + 2] = Math.sin(theta) * r * radius

    const color = inner.clone().lerp(outer, Math.random() * 0.9)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const material = new THREE.PointsMaterial({
    size: 0.016,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  })

  return new THREE.Points(geometry, material)
}

/** 物流路径流光（贝塞尔弧线 + 流动光点） */
function createRoutes(group: THREE.Group) {
  mapRoutes.forEach((route, index) => {
    const from = mapNodeMap[route.from]
    const to = mapNodeMap[route.to]
    if (!from || !to) return

    const start = latLngToVector3(from.lat, from.lng, RADIUS)
    const end = latLngToVector3(to.lat, to.lng, RADIUS)
    const distance = start.distanceTo(end)
    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(RADIUS + distance * 0.42)
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end)

    const tube = new THREE.TubeGeometry(curve, 54, 0.0035, 6, false)
    const tubeMesh = new THREE.Mesh(
      tube,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffb066'),
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    )
    group.add(tubeMesh)

    // 流光点
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 10, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d6') })
    )
    group.add(glow)
    travelers.push({
      mesh: glow,
      curve,
      offset: index / mapRoutes.length,
      speed: 0.055 + Math.random() * 0.05
    })
  })
}

/** 节点标记：节点球 + 扩散圆环 */
function createMarkers(group: THREE.Group) {
  mapNodes.forEach((node) => {
    const position = latLngToVector3(node.lat, node.lng, RADIUS * 1.005)
    const color = node.type === 'center' ? '#55a5b3' : node.type === 'hub' ? '#c4e3e6' : '#7fe0b0'
    const size = node.type === 'center' ? 0.026 : 0.018

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(size, 14, 14),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color) })
    )
    dot.position.copy(position)
    group.add(dot)

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(size * 1.3, size * 2.1, 24),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    )
    ring.position.copy(position.clone().multiplyScalar(1.004))
    ring.lookAt(0, 0, 0)
    group.add(ring)

    markers.push({ mesh: dot, ring, seed: Math.random() * Math.PI * 2 })
  })
}

function applyTheme() {
  const dark = appStore.theme === 'dark'
  if (coreMesh) {
    const material = coreMesh.material as THREE.MeshBasicMaterial
    material.color = new THREE.Color(dark ? '#1b1109' : '#fff3e3')
    material.opacity = dark ? 0.94 : 0.82
  }
  if (gridLines) {
    const material = gridLines.material as THREE.LineBasicMaterial
    material.color = new THREE.Color(dark ? '#8a4f22' : '#e0a870')
    material.opacity = dark ? 0.22 : 0.14
  }
}

function init() {
  if (!container.value) return
  const width = container.value.clientWidth
  const height = container.value.clientHeight

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  } catch {
    failed.value = true
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  container.value.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
  camera.position.set(0, 0.35, 3.25)
  camera.lookAt(0, 0, 0)

  clock = new THREE.Clock()
  globe = new THREE.Group()
  globe.rotation.z = -0.38
  scene.add(globe)

  // 球体核心
  coreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 0.985, 48, 36),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3e3'), transparent: true, opacity: 0.82 })
  )
  globe.add(coreMesh)

  // 经纬网格
  gridLines = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.SphereGeometry(RADIUS * 1.002, 26, 16)),
    new THREE.LineBasicMaterial({ color: new THREE.Color('#e0a870'), transparent: true, opacity: 0.14 })
  )
  globe.add(gridLines)

  // 大气光圈
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 1.16, 42, 32),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff9d54'),
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  )
  globe.add(halo)

  globe.add(createDotSphere())
  createRoutes(globe)
  createMarkers(globe)

  // 外圈轨道环
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(RADIUS * 1.34, 0.0035, 8, 120),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#8fc8d0'),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  )
  orbit.rotation.x = Math.PI / 2.1
  globe.add(orbit)

  applyTheme()

  observer = new ResizeObserver(() => {
    if (!container.value || !renderer || !camera) return
    const w = container.value.clientWidth
    const h = container.value.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  })
  observer.observe(container.value)

  window.addEventListener('mousemove', onPointerMove)
  tick()
}

function onPointerMove(event: MouseEvent) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1
  pointer.y = (event.clientY / window.innerHeight) * 2 - 1
}

function tick() {
  raf = requestAnimationFrame(tick)
  if (!renderer || !scene || !camera || !globe || !clock) return

  const time = clock.getElapsedTime()
  globe.rotation.y += 0.0017 + pointer.x * 0.0008

  travelers.forEach((traveler, index) => {
    const progress = (time * traveler.speed + traveler.offset) % 1
    const point = traveler.curve.getPointAt(progress)
    traveler.mesh.position.copy(point)
    const scale = 0.7 + Math.sin(time * 5 + index) * 0.35
    traveler.mesh.scale.setScalar(Math.max(0.35, scale))
  })

  markers.forEach((marker, index) => {
    const pulse = 1 + Math.sin(time * 2.2 + marker.seed) * 0.28
    marker.ring.scale.setScalar(pulse)
    ;(marker.ring.material as THREE.MeshBasicMaterial).opacity = 0.5 - (pulse - 0.72) * 0.3
    marker.mesh.scale.setScalar(0.9 + Math.sin(time * 3 + index) * 0.12)
  })

  camera.position.x += (pointer.x * 0.42 - camera.position.x) * 0.03
  camera.position.y += (0.35 - pointer.y * 0.36 - camera.position.y) * 0.03
  camera.lookAt(0, 0, 0)

  renderer.render(scene, camera)
}

function dispose() {
  cancelAnimationFrame(raf)
  window.removeEventListener('mousemove', onPointerMove)
  observer?.disconnect()
  observer = null
  travelers.length = 0
  markers.length = 0

  scene?.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    const material = mesh.material as THREE.Material | THREE.Material[] | undefined
    if (Array.isArray(material)) {
      material.forEach((item) => item.dispose())
    } else {
      material?.dispose()
    }
  })

  renderer?.dispose()
  if (renderer?.domElement.parentElement) {
    renderer.domElement.parentElement.removeChild(renderer.domElement)
  }
  renderer = null
  scene = null
  camera = null
  globe = null
  coreMesh = null
  gridLines = null
}

onMounted(init)
onUnmounted(dispose)
watch(() => appStore.theme, applyTheme)
</script>

<template>
  <div class="globe-wrap">
    <div ref="container" class="globe-canvas"></div>

    <!-- 悬浮数据标签 -->
    <div class="globe-overlay">
      <div class="globe-chip">
        <span class="globe-chip__label">全国物流节点</span>
        <strong class="num-font">12</strong>
      </div>
      <div class="globe-chip">
        <span class="globe-chip__label">在途干线车辆</span>
        <strong class="num-font">286</strong>
      </div>
      <div class="globe-chip">
        <span class="globe-chip__label">实时处理订单</span>
        <strong class="num-font">12,480</strong>
      </div>
    </div>

    <div class="globe-legend">
      <span><i class="dot dot--center"></i>区域物流中心</span>
      <span><i class="dot dot--hub"></i>干线枢纽</span>
      <span><i class="dot dot--station"></i>城市配送站</span>
    </div>

    <div v-if="failed" class="globe-fallback">当前环境不支持 WebGL，已降级为静态展示</div>
  </div>
</template>

<style scoped>
.globe-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 380px;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: radial-gradient(60% 70% at 50% 45%, rgba(255, 168, 92, 0.18) 0%, rgba(255, 168, 92, 0) 70%);
}

.globe-canvas {
  position: absolute;
  inset: 0;
}

.globe-overlay {
  position: absolute;
  left: 18px;
  top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.globe-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  border-radius: 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(10px);
  animation: fadeInUp 0.7s both;
}

.globe-chip__label {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.globe-chip strong {
  font-size: 16px;
  color: var(--brand-primary);
  letter-spacing: 0.5px;
}

.globe-legend {
  position: absolute;
  left: 18px;
  bottom: 16px;
  display: flex;
  gap: 16px;
  font-size: 11.5px;
  color: var(--text-secondary);
  pointer-events: none;
}

.globe-legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot--center {
  background: #55a5b3;
  box-shadow: 0 0 8px #55a5b3;
}

.dot--hub {
  background: #c4e3e6;
  box-shadow: 0 0 8px #c4e3e6;
}

.dot--station {
  background: #7fe0b0;
  box-shadow: 0 0 8px #7fe0b0;
}

.globe-fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--text-muted);
  font-size: 13px;
}
</style>
