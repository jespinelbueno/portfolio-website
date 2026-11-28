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
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Raycaster,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three'

const slots = [
  { x: -1.72, z: -1.34 },
  { x: 1.72, z: -1.34 },
  { x: -1.72, z: 1.34 },
  { x: 1.72, z: 1.34 },
]

export function createSkillsMap(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  initialIndex: number | null,
  positionLabel: (index: number, x: number, y: number) => void,
) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))

  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40)
  camera.position.set(4.6, 8.85, 12)
  camera.lookAt(0, 0.32, 0)

  const keyLight = new DirectionalLight(0xe5e7eb, 2.1)
  keyLight.position.set(-4, 8, 3)
  const rimLight = new DirectionalLight(0x94a3b8, 1.0)
  rimLight.position.set(4, 4, -4)
  scene.add(new AmbientLight(0xe2e8f0, 0.86), keyLight, rimLight)

  const board = new Group()
  scene.add(board)
  const baseMaterial = new MeshStandardMaterial({ color: 0x1e293b, roughness: 0.84 })
  const surfaceMaterial = new MeshStandardMaterial({ color: 0x0f172a, roughness: 0.84 })
  const boardEdge = new LineBasicMaterial({ color: 0x475569 })

  function outlined(geometry: BufferGeometry, surface: MeshStandardMaterial, edge: LineBasicMaterial) {
    const group = new Group()
    group.add(new Mesh(geometry, surface), new LineSegments(new EdgesGeometry(geometry), edge))
    return group
  }

  const base = outlined(new BoxGeometry(7.10, 0.22, 5.78), baseMaterial, boardEdge)
  base.position.y = -0.29
  const surface = outlined(new BoxGeometry(6.94, 0.16, 5.62), surfaceMaterial, boardEdge)
  surface.position.y = -0.10
  board.add(base, surface)

  const grid = []
  for (let x = -3.2; x <= 3.3; x += 0.4) {
    grid.push(new Vector3(x, 0.005, -2.65), new Vector3(x, 0.005, 2.65))
  }
  for (let z = -2.6; z <= 2.7; z += 0.4) {
    grid.push(new Vector3(-3.3, 0.005, z), new Vector3(3.3, 0.005, z))
  }
  board.add(new LineSegments(
    new BufferGeometry().setFromPoints(grid),
    new LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.52 }),
  ))

  const tileIdle = new Color(0x1e293b)
  const tileActive = new Color(0x334155)
  const formIdle = new Color(0x475569)
  const formActive = new Color(0x94a3b8)
  const edgeIdle = new Color(0x64748b)
  const edgeActive = new Color(0xe5e7eb)
  const traceIdle = new Color(0x475569)
  const traceActive = new Color(0x94a3b8)
  const position = new Vector3()
  const pickMaterial = new MeshBasicMaterial({ visible: false })

  const modules = slots.map(({ x, z }, index) => {
    const group = new Group()
    const tile = new MeshStandardMaterial({ color: tileIdle, roughness: 0.8 })
    const body = new MeshStandardMaterial({ color: formIdle, roughness: 0.65 })
    const edge = new LineBasicMaterial({ color: edgeIdle })
    group.position.set(x, 0, z)
    board.add(group)

    function part(geometry: BufferGeometry, px: number, py: number, pz: number, material = body) {
      const object = outlined(geometry, material, edge)
      object.position.set(px, py, pz)
      group.add(object)
      return object
    }

    part(new BoxGeometry(2.54, 0.15, 1.83), 0, 0.115, 0, tile)
    part(new BoxGeometry(2.36, 0.10, 1.65), 0, 0.231, 0, tile)

    if (index === 0) {
      for (let layer = 0; layer < 3; layer++) {
        part(new CylinderGeometry(0.58, 0.58, 0.13, 20), 0, 0.36 + layer * 0.18, 0)
      }
    } else if (index === 1) {
      part(new BoxGeometry(1.12, 0.58, 0.15), -0.18, 0.59, -0.32)
      part(new BoxGeometry(1.12, 0.58, 0.15), 0.15, 0.63, 0.15)
      part(new BoxGeometry(0.63, 0.035, 0.025), 0.1, 0.71, 0.24, tile)
      part(new BoxGeometry(0.38, 0.035, 0.025), -0.025, 0.57, 0.24, tile)
    } else if (index === 2) {
      part(new BoxGeometry(1.02, 0.06, 0.1), 0, 0.35, -0.22, tile)
      part(new BoxGeometry(0.10, 0.06, 0.48), 0, 0.35, 0.01, tile)
      part(new BoxGeometry(0.32, 0.31, 0.32), -0.55, 0.44, -0.22)
      part(new BoxGeometry(0.32, 0.31, 0.32), 0.55, 0.44, -0.22)
      part(new BoxGeometry(0.36, 0.42, 0.36), 0, 0.5, 0.37)
    } else {
      part(new TorusGeometry(0.30, 0.064, 8, 24, Math.PI), 0, 0.773, 0)
      part(new BoxGeometry(0.83, 0.44, 0.38), 0, 0.525, 0)
      part(new SphereGeometry(0.080, 12, 8), 0, 0.535, 0.18, tile)
    }

    const trace = new LineBasicMaterial({ color: traceIdle })
    const direction = Math.sign(x)
    const points = [-0.16, 0, 0.16].flatMap(offset => {
      const from = x - direction * 0.98
      const elbow = direction * (0.31 + offset)
      const end = direction * (0.12 + offset)
      return [
        new Vector3(from, 0.04, z + offset), new Vector3(elbow, 0.04, z + offset),
        new Vector3(elbow, 0.04, z + offset), new Vector3(elbow, 0.04, z * 0.29),
        new Vector3(elbow, 0.04, z * 0.29), new Vector3(end, 0.04, z * 0.15),
      ]
    })
    board.add(new LineSegments(new BufferGeometry().setFromPoints(points), trace))

    const hit = new Mesh(new BoxGeometry(2.64, 1.2, 1.96), pickMaterial)
    hit.position.y = 0.55
    hit.userData.index = index
    group.add(hit)

    return { group, tile, body, edge, trace, hit }
  })

  const sockets = new MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
  for (const x of [-3.15, 3.15]) {
    for (const z of [-2.46, 2.46]) {
      const socket = outlined(new CylinderGeometry(0.155, 0.155, 0.07, 12), sockets, boardEdge)
      socket.position.set(x, 0.031, z)
      board.add(socket)
    }
  }

  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  board.traverse(object => {
    if (!(object instanceof Mesh || object instanceof LineSegments)) return
    geometries.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material)
    }
  })

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const ray = new Raycaster()
  const pointer = new Vector2()
  const targets = modules.map(module => module.hit)
  let frame: number | undefined
  let selected = initialIndex
  let hovered: number | null = null
  let width = 0
  let height = 0
  let tiltX = 0
  let tiltY = 0

  function redraw() {
    if (frame === undefined) frame = requestAnimationFrame(render)
  }

  function approach(value: number, target: number) {
    if (reduceMotion.matches || Math.abs(value - target) < 0.002) return target
    redraw()
    return value + (target - value) * 0.22
  }

  function render() {
    frame = undefined
    if (width === 0 || height === 0) return

    board.rotation.x = approach(board.rotation.x, reduceMotion.matches ? 0 : tiltX)
    board.rotation.y = approach(board.rotation.y, reduceMotion.matches ? 0 : tiltY)
    modules.forEach(({ group }, index) => {
      group.position.y = approach(group.position.y, index === selected ? 0.30 : index === hovered ? 0.13 : 0)
    })

    renderer.render(scene, camera)
    modules.forEach(({ group }, index) => {
      position.set(0, 0.25, 0.93)
      group.localToWorld(position).project(camera)
      positionLabel(index, ((position.x + 1) / 2) * width, ((1 - position.y) / 2) * height)
    })
  }

  function updateColors() {
    modules.forEach(({ tile, body, edge, trace }, index) => {
      const active = index === selected || index === hovered
      tile.color.copy(active ? tileActive : tileIdle)
      body.color.copy(active ? formActive : formIdle)
      edge.color.copy(active ? edgeActive : edgeIdle)
      trace.color.copy(active ? traceActive : traceIdle)
    })
    redraw()
  }

  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    if (!width || !height) return

    const scale = Math.min(width / 9.2, height / 7.55)
    camera.left = -width / (2 * scale)
    camera.right = width / (2 * scale)
    camera.top = height / (2 * scale)
    camera.bottom = -height / (2 * scale)
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    redraw()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  resize()
  updateColors()

  return {
    select(index: number | null) {
      selected = index
      updateColors()
    },
    highlight(index: number | null) {
      if (index === hovered) return
      hovered = index
      updateColors()
    },
    tilt(x: number, y: number) {
      tiltX = -y * 0.085
      tiltY = x * 0.115
      redraw()
    },
    pick(x: number, y: number) {
      if (!width || !height) return null
      pointer.set((x / width) * 2 - 1, 1 - (y / height) * 2)
      ray.setFromCamera(pointer, camera)
      return (ray.intersectObjects(targets, false)[0]?.object.userData.index as number | undefined) ?? null
    },
    dispose() {
      observer.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
      geometries.forEach(geometry => geometry.dispose())
      materials.forEach(material => material.dispose())
      renderer.dispose()
    },
  }
}
