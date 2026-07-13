import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import gsap from 'gsap'

const positions = [-2.55, -0.82, 0.82, 2.55]

function findServiceId(object) {
  let current = object
  while (current) {
    if (current.userData.serviceId) return current.userData.serviceId
    current = current.parent
  }
  return null
}

export function ProductStage({ services, selectedId, onSelect }) {
  const hostRef = useRef(null)
  const modelsRef = useRef(new Map())
  const selectedRef = useRef(selectedId)
  const [status, setStatus] = useState('loading')

  selectedRef.current = selectedId

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    const models = modelsRef.current

    const styles = getComputedStyle(document.documentElement)
    const paper = styles.getPropertyValue('--color-paper').trim()
    const ink = styles.getPropertyValue('--color-ink').trim()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(paper)

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
    camera.position.set(0, 1.35, 11.5)
    camera.lookAt(0, 0.2, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.tabIndex = -1
    host.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(paper, ink, 2.4))
    const key = new THREE.DirectionalLight(paper, 5.5)
    key.position.set(-4, 7, 7)
    key.castShadow = true
    scene.add(key)

    const fill = new THREE.DirectionalLight(paper, 2.4)
    fill.position.set(5, 2, 3)
    scene.add(fill)

    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.14, 2.1),
      new THREE.MeshStandardMaterial({ color: ink, roughness: 0.68, metalness: 0.12 }),
    )
    shelf.position.set(0, -1.12, 0)
    shelf.receiveShadow = true
    scene.add(shelf)

    const loader = new GLTFLoader()
    const loadModel = (service, index) => new Promise((resolve, reject) => {
      loader.load(service.model, (gltf) => {
        const model = gltf.scene
        model.userData.serviceId = service.id
        model.position.set(positions[index], -0.97, 0)
        model.rotation.y = index * -0.12 + 0.15
        model.traverse((child) => {
          child.userData.serviceId = service.id
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })
        const bounds = new THREE.Box3().setFromObject(model)
        const size = bounds.getSize(new THREE.Vector3())
        const baseScale = 2.15 / size.y
        model.userData.baseScale = baseScale
        model.scale.setScalar(baseScale * (service.id === selectedRef.current ? 1.08 : 1))
        const scaledBounds = new THREE.Box3().setFromObject(model)
        model.position.y -= scaledBounds.min.y + 0.97
        scene.add(model)
        models.set(service.id, model)
        resolve()
      }, undefined, reject)
    })

    Promise.all(services.map(loadModel))
      .then(() => setStatus('ready'))
      .catch(() => setStatus('error'))

    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    resize()

    const pointer = new THREE.Vector2()
    const raycaster = new THREE.Raycaster()
    let hoveredId = null
    const onPointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(scene.children, true).find((item) => findServiceId(item.object))
      hoveredId = hit ? findServiceId(hit.object) : null
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'default'
    }
    const onPointerLeave = () => {
      hoveredId = null
      renderer.domElement.style.cursor = 'default'
    }
    const onClick = () => {
      if (hoveredId) onSelect(hoveredId)
    }
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerleave', onPointerLeave)
    renderer.domElement.addEventListener('click', onClick)

    const tick = () => renderer.render(scene, camera)
    gsap.ticker.add(tick)

    if (!reduced) {
      gsap.to(scene.rotation, { y: 0.035, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    }

    return () => {
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave)
      renderer.domElement.removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      gsap.killTweensOf(scene.rotation)
      scene.traverse((object) => {
        if (object.isMesh) {
          object.geometry?.dispose()
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
          else object.material?.dispose()
        }
      })
      models.clear()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [onSelect, services])

  useEffect(() => {
    modelsRef.current.forEach((model, id) => {
      const active = id === selectedId
      const scale = model.userData.baseScale * (active ? 1.08 : 1)
      gsap.to(model.rotation, {
        y: active ? model.rotation.y + Math.PI * 2 : 0.08,
        duration: active ? 1.05 : 0.65,
        ease: 'power3.out',
        overwrite: true,
      })
      gsap.to(model.scale, {
        x: scale,
        y: scale,
        z: scale,
        duration: 0.45,
        ease: 'back.out(1.7)',
        overwrite: true,
      })
    })
  }, [selectedId])

  return (
    <div ref={hostRef} className="product-stage" role="img" aria-label="Interactive 3D lineup of four service packages">
      {status === 'loading' && <div className="stage-state" role="status">Stocking the shelf...</div>}
      {status === 'error' && <div className="stage-state stage-error" role="alert">The 3D shelf could not load. Use the service buttons below.</div>}
      <span className="stage-note" aria-hidden="true">WebGL product aisle</span>
    </div>
  )
}
