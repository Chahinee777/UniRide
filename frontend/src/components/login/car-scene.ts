import {
  ACESFilmicToneMapping, Box3, CanvasTexture, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, Texture, Vector3, WebGLRenderer, type Object3D,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

/** Every model is scaled to this length (metres), whatever unit it was drawn in. */
const CAR_LENGTH = 4.3

/** A soft dark spot under the car: cheaper than a real shadow, and it suits a car standing still. */
function groundShadow(width: number, length: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.filter = 'blur(18px)'
  ctx.fillStyle = 'rgb(5 8 20 / 0.85)'
  ctx.beginPath()
  ctx.roundRect(52, 44, 152, 168, 26)
  ctx.fill()
  const plane = new Mesh(new PlaneGeometry(width * 1.65, length * 1.5), new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false }))
  plane.rotation.x = -Math.PI / 2
  plane.position.y = 0.004
  return plane
}

function disposeTree(root: Object3D) {
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return
    node.geometry.dispose()
    for (const material of [node.material].flat()) {
      for (const value of Object.values(material)) if (value instanceof Texture) value.dispose()
      material.dispose()
    }
  })
}

export interface CarScene {
  /** Turns the car by hand (arrow keys), in radians. */
  turn: (sideways: number, up: number) => void
  zoom: (factor: number) => void
  destroy: () => void
}

/**
 * Shows a car model in `canvas`: drag to turn it, scroll or pinch to zoom. It turns slowly by itself
 * until the visitor takes over. Throws when WebGL is not available.
 */
export function openCarScene(canvas: HTMLCanvasElement, url: string, on: { progress: (part: number) => void; ready: () => void; error: () => void }): CarScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = environment.texture
  pmrem.dispose()
  const sun = new DirectionalLight('#ffffff', 1.6)
  sun.position.set(4, 7, 5)
  scene.add(sun)

  const camera = new PerspectiveCamera(32, 1, 0.1, 60)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.enablePan = false
  controls.minPolarAngle = 0.5
  controls.maxPolarAngle = Math.PI / 2 - 0.03 // never below the ground
  controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  controls.autoRotateSpeed = 1.1
  controls.target.set(0, 0.62, 0)
  controls.addEventListener('start', () => (controls.autoRotate = false))

  // Same three-quarter view as the picture in the carousel, from far enough to fit the whole car.
  const view = new Vector3(0.62, 0.24, 1).normalize()
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const fit = Math.max(1.35 / half, 2.15 / (half * camera.aspect)) + 0.9
    const zoomed = controls.maxDistance === Infinity ? 1 : camera.position.distanceTo(controls.target) / (controls.maxDistance / 1.3)
    controls.minDistance = fit * 0.5
    controls.maxDistance = fit * 1.3
    if (zoomed === 1) camera.position.copy(view).multiplyScalar(fit).add(controls.target)
    else camera.position.sub(controls.target).setLength(fit * zoomed).add(controls.target)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  let destroyed = false
  const car = new Group()
  scene.add(car)
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
    url,
    ({ scene: model }) => {
      if (destroyed) return disposeTree(model)
      const size = new Box3().setFromObject(model).getSize(new Vector3())
      model.scale.multiplyScalar(CAR_LENGTH / Math.max(size.x, size.z))
      const box = new Box3().setFromObject(model)
      const center = box.getCenter(new Vector3())
      model.position.sub(new Vector3(center.x, box.min.y, center.z))
      model.traverse((node) => {
        if (node instanceof Mesh && node.material instanceof MeshStandardMaterial && node.material.transparent) node.material.depthWrite = false
      })
      box.getSize(size)
      car.add(model, groundShadow(size.x, size.z))
      on.ready()
    },
    (e) => e.total > 0 && on.progress(e.loaded / e.total),
    () => !destroyed && on.error(),
  )

  renderer.setAnimationLoop(() => {
    controls.update()
    renderer.render(scene, camera)
  })

  const offset = new Vector3()
  const moveCamera = (change: () => void) => {
    controls.autoRotate = false
    offset.copy(camera.position).sub(controls.target)
    change()
    camera.position.copy(controls.target).add(offset)
  }
  return {
    turn: (sideways, up) =>
      moveCamera(() => {
        const r = offset.length()
        const azimuth = Math.atan2(offset.x, offset.z) + sideways
        const polar = Math.min(controls.maxPolarAngle, Math.max(controls.minPolarAngle, Math.acos(offset.y / r) - up))
        offset.setFromSphericalCoords(r, polar, azimuth)
      }),
    zoom: (factor) => moveCamera(() => offset.multiplyScalar(factor)),
    destroy: () => {
      destroyed = true
      observer.disconnect()
      renderer.setAnimationLoop(null)
      controls.dispose()
      disposeTree(scene)
      environment.dispose()
      renderer.dispose()
    },
  }
}
