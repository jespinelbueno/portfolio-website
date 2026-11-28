import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three'
import type { TimelineItem } from '@/data/timeline'

const orbitRadius = 3.65
const fullTurn = Math.PI * 2
const frontAngle = 0.46
const initialElevation = 0.62
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export type ProjectedColumn = {
  x: number
  y: number
  baseY: number
  depth: number
}

function durationInMonths(item: TimelineItem, today: Date) {
  const dates = [...(item.dateLabel ?? '').matchAll(/\b([A-Za-z]{3}) (\d{4})\b/g)]
  const explicitMonths = dates.map(([, month, year]) => {
    const index = monthNames.indexOf(month)
    return index < 0 ? undefined : Number(year) * 12 + index
  })
  const start = explicitMonths[0] ?? (item.startYear === undefined ? undefined : item.startYear * 12)
  const end = item.endYear === 'Present'
    ? today.getFullYear() * 12 + today.getMonth()
    : explicitMonths[1] ?? (typeof item.endYear === 'number' ? item.endYear * 12 : undefined)

  return start !== undefined && end !== undefined && end > start ? end - start : null
}

export function createTimelineOrbit(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  items: TimelineItem[],
  initialIndex: number,
  positionColumns: (columns: ProjectedColumn[], width: number, height: number) => void,
) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))

  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 50)
  const keyLight = new DirectionalLight(0xe5e7eb, 2.6)
  keyLight.position.set(-4, 7, 5)
  const rimLight = new DirectionalLight(0x94a3b8, 1.1)
  rimLight.position.set(4, 3, -5)
  scene.add(new AmbientLight(0xe2e8f0, 0.76), keyLight, rimLight)

  const floor = new Group()
  floor.position.y = -0.05
  const gridMaterial = new LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.78 })
  for (const radius of [0.62, 1.3, 2, 2.72, 3.16, 4.08, 4.57]) {
    const points = Array.from({ length: 96 }, (_, index) => {
      const angle = (index / 96) * fullTurn
      return new Vector3(radius * Math.sin(angle), 0, radius * Math.cos(angle))
    })
    floor.add(new LineLoop(new BufferGeometry().setFromPoints(points), gridMaterial))
  }

  const ticks = Array.from({ length: 96 }, (_, index) => {
    const angle = (index / 96) * fullTurn
    const innerRadius = index % 8 === 0 ? 0.62 : index % 4 === 0 ? 4.25 : 4.43
    return [
      new Vector3(innerRadius * Math.sin(angle), 0, innerRadius * Math.cos(angle)),
      new Vector3(4.57 * Math.sin(angle), 0, 4.57 * Math.cos(angle)),
    ]
  }).flat()
  floor.add(new LineSegments(new BufferGeometry().setFromPoints(ticks), gridMaterial))
  scene.add(floor)

  const orbit = new Group()
  const track = new Mesh(
    new TorusGeometry(orbitRadius, 0.018, 8, 128),
    new MeshBasicMaterial({ color: 0x64748b }),
  )
  track.rotation.x = -Math.PI / 2
  orbit.add(track)
  scene.add(orbit)

  const today = new Date()
  const durations = items.map(item => durationInMonths(item, today))
  const longest = Math.max(12, ...durations.map(duration => duration ?? 0))
  const heightPerMonth = 3.15 / longest
  const monthsPerSegment = Math.max(6, Math.ceil(longest / 60) * 6)
  const angleAt = (index: number) => (index / items.length) * fullTurn

  const workShape = new BoxGeometry(0.31, 1, 0.31)
  const educationShape = new CylinderGeometry(0.25, 0.25, 1, 4)
  const workEdges = new EdgesGeometry(workShape)
  const educationEdges = new EdgesGeometry(educationShape)
  const baseShape = new TorusGeometry(0.34, 0.016, 8, 32)
  const selectedColor = new Color(0x94a3b8)
  const activeEdgeColor = new Color(0xe5e7eb)
  const idleEdgeColor = new Color(0x94a3b8)
  const educationColor = new Color(0x475569)
  const workColor = new Color(0x334155)
  const chart = items.map((item, index) => {
    const angle = angleAt(index)
    const column = new Group()
    column.position.set(orbitRadius * Math.sin(angle), 0, orbitRadius * Math.cos(angle))

    const education = item.type === 'education'
    const duration = durations[index]
    const height = (duration ?? 0) * heightPerMonth
    const segmentCount = Math.ceil((duration ?? 0) / monthsPerSegment)
    const shape = education ? educationShape : workShape
    const edges = education ? educationEdges : workEdges
    const idleColor = education ? educationColor : workColor
    const surfaces = new MeshStandardMaterial({ color: idleColor, roughness: 0.65, metalness: 0.1 })
    const outlines = new LineBasicMaterial({ color: idleEdgeColor, transparent: true, opacity: 0.62 })
    for (let band = 0; band < segmentCount; band++) {
      const bottom = band * monthsPerSegment * heightPerMonth
      const top = Math.min(height, (band + 1) * monthsPerSegment * heightPerMonth)
      const segment = new Group()
      segment.position.y = (bottom + top) / 2
      const bandHeight = top - bottom
      segment.scale.y = bandHeight - (segmentCount > 1 ? Math.min(0.037, bandHeight * 0.2) : 0)
      segment.add(new Mesh(shape, surfaces), new LineSegments(edges, outlines))
      column.add(segment)
    }

    const base = new Mesh(baseShape, new MeshBasicMaterial({ color: 0x475569 }))
    base.rotation.x = -Math.PI / 2
    column.add(base)
    orbit.add(column)
    return { column, height, surfaces, outlines, base, idleColor }
  })

  const geometry = new Set<BufferGeometry>([workShape, educationShape, workEdges, educationEdges])
  const materials = new Set<Material>(chart.flatMap(({ surfaces, outlines }) => [surfaces, outlines]))
  scene.traverse(object => {
    if (!(object instanceof Mesh || object instanceof LineLoop || object instanceof LineSegments)) return
    geometry.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material)
    }
  })

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const point = new Vector3()
  const topPoint = new Vector3()
  let frame: number | undefined
  let width = 0
  let height = 0
  let selected = initialIndex
  let hovered: number | null = null
  let yaw = frontAngle - angleAt(initialIndex)
  let desiredYaw = yaw
  let elevation = initialElevation
  let desiredElevation = elevation

  function invalidate() {
    if (frame === undefined) frame = requestAnimationFrame(render)
  }

  function approach(value: number, target: number) {
    if (reduceMotion.matches || Math.abs(target - value) < 0.002) return target
    invalidate()
    return value + (target - value) * 0.23
  }

  function render() {
    frame = undefined
    if (width === 0 || height === 0) return

    yaw = approach(yaw, desiredYaw)
    elevation = approach(elevation, desiredElevation)
    camera.position.set(0, 14 * Math.sin(elevation), 14 * Math.cos(elevation))
    camera.lookAt(0, 0, 0)
    orbit.rotation.y = yaw
    floor.rotation.y = yaw * 0.2
    scene.updateMatrixWorld()
    renderer.render(scene, camera)

    const projected = chart.map(({ column, height: columnHeight }) => {
      column.getWorldPosition(point)
      topPoint.copy(point)
      topPoint.y += columnHeight
      topPoint.project(camera)
      point.project(camera)
      return {
        x: ((topPoint.x + 1) / 2) * width,
        y: ((1 - topPoint.y) / 2) * height,
        baseY: ((1 - point.y) / 2) * height,
        depth: point.z,
      }
    })
    positionColumns(projected, width, height)
  }

  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    if (!width || !height) return

    const compact = width < 720
    const scale = Math.min(width / (compact ? 10.4 : 10.7), height / (compact ? 14.1 : 8.65))
    const centerY = height * (compact ? 0.44 : 0.63)
    camera.left = -width / (2 * scale)
    camera.right = width / (2 * scale)
    camera.top = centerY / scale
    camera.bottom = -(height - centerY) / scale
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    invalidate()
  }

  function updateHighlights() {
    chart.forEach(({ surfaces, outlines, base, idleColor }, index) => {
      const active = index === selected
      const highlighted = active || index === hovered
      surfaces.color.copy(highlighted ? selectedColor : idleColor)
      outlines.color.copy(highlighted ? activeEdgeColor : idleEdgeColor)
      outlines.opacity = highlighted ? 0.95 : 0.62
      base.material.color.copy(active ? activeEdgeColor : idleColor)
    })
    invalidate()
  }

  function select(index: number) {
    selected = index
    const difference = frontAngle - angleAt(index) - yaw
    desiredYaw = yaw + Math.atan2(Math.sin(difference), Math.cos(difference))
    updateHighlights()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  resize()
  select(initialIndex)

  return {
    durations,
    select,
    redraw: invalidate,
    highlight(index: number | null) {
      if (hovered === index) return
      hovered = index
      updateHighlights()
    },
    reset(index: number) {
      desiredElevation = initialElevation
      select(index)
    },
    rotate(horizontal: number, vertical: number) {
      desiredYaw += horizontal
      desiredElevation = Math.min(0.94, Math.max(0.38, desiredElevation + vertical))
      invalidate()
    },
    dispose() {
      observer.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
      geometry.forEach(shape => shape.dispose())
      materials.forEach(material => material.dispose())
      renderer.dispose()
    },
  }
}
