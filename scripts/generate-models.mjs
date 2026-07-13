import { mkdir, writeFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

globalThis.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }

  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString('base64')}`
      this.onloadend?.()
    })
  }
}

const colors = {
  ink: '#171815',
  paper: '#fff9ee',
  red: '#d52f1a',
  blue: '#1755d1',
  silver: '#b9bbb7',
}

const material = (color, options = {}) => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.54,
  metalness: 0.04,
  ...options,
})

function addBox(group, size, position, color, name) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material(color))
  mesh.position.set(...position)
  mesh.name = name
  group.add(mesh)
  return mesh
}

function createBrandBox() {
  const group = new THREE.Group()
  group.name = 'BrandSystemCerealBox'
  addBox(group, [1.25, 2.2, 0.62], [0, 0, 0], colors.blue, 'PrintedCarton')
  addBox(group, [0.74, 0.74, 0.025], [0, -0.42, 0.325], colors.ink, 'FrontMark')
  addBox(group, [0.74, 0.13, 0.028], [0, 0.36, 0.327], colors.paper, 'FrontRuleOne')
  addBox(group, [0.5, 0.13, 0.028], [-0.12, 0.62, 0.327], colors.paper, 'FrontRuleTwo')
  addBox(group, [0.9, 0.04, 0.18], [0, 1.08, 0], colors.ink, 'TopFold')
  return group
}

function createWebCarton() {
  const group = new THREE.Group()
  group.name = 'WebDesignMilkCarton'
  addBox(group, [0.92, 1.55, 0.68], [0, -0.25, 0], colors.paper, 'CartonBody')

  const roof = new THREE.BufferGeometry()
  const vertices = new Float32Array([
    -0.46, 0.525, -0.34, 0.46, 0.525, -0.34, 0, 1.05, -0.34,
    -0.46, 0.525, 0.34, 0, 1.05, 0.34, 0.46, 0.525, 0.34,
    -0.46, 0.525, -0.34, 0, 1.05, -0.34, -0.46, 0.525, 0.34,
    -0.46, 0.525, 0.34, 0, 1.05, -0.34, 0, 1.05, 0.34,
    0.46, 0.525, -0.34, 0.46, 0.525, 0.34, 0, 1.05, -0.34,
    0.46, 0.525, 0.34, 0, 1.05, 0.34, 0, 1.05, -0.34,
  ])
  roof.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  roof.computeVertexNormals()
  const roofMesh = new THREE.Mesh(roof, material(colors.paper))
  roofMesh.name = 'FoldedRoof'
  group.add(roofMesh)

  addBox(group, [0.52, 0.7, 0.025], [0, -0.18, 0.355], colors.ink, 'FrontWindow')
  addBox(group, [0.74, 0.13, 0.028], [0, -0.75, 0.357], colors.red, 'FooterBand')
  addBox(group, [0.52, 0.08, 0.12], [0, 1.04, 0], colors.ink, 'TopSeal')
  return group
}

function createMotionCan() {
  const group = new THREE.Group()
  group.name = 'MotionStudioCan'
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.55, 48), material(colors.red, { roughness: 0.42, metalness: 0.18 }))
  body.name = 'PrintedCan'
  group.add(body)
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.592, 0.592, 0.46, 48), material(colors.ink, { roughness: 0.38, metalness: 0.12 }))
  band.name = 'LabelBand'
  band.position.y = 0.18
  group.add(band)
  for (const y of [-0.79, 0.79]) {
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.59, 0.055, 48), material(colors.silver, { roughness: 0.3, metalness: 0.82 }))
    lid.position.y = y
    lid.name = y > 0 ? 'TopLid' : 'BottomLid'
    group.add(lid)
  }
  const pull = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 24), material(colors.ink, { metalness: 0.7 }))
  pull.rotation.x = Math.PI / 2
  pull.position.set(0.08, 0.83, 0)
  pull.name = 'PullTab'
  group.add(pull)
  return group
}

function createCampaignPouch() {
  const group = new THREE.Group()
  group.name = 'CampaignFoilPouch'
  addBox(group, [1.15, 1.75, 0.22], [0, 0, 0], colors.silver, 'FoilPouch')
  addBox(group, [1.26, 0.16, 0.3], [0, 0.88, 0], colors.silver, 'TopSeal')
  addBox(group, [1.26, 0.12, 0.3], [0, -0.88, 0], colors.silver, 'BottomSeal')
  addBox(group, [0.7, 0.74, 0.03], [0, -0.04, 0.128], colors.ink, 'FrontLabel')
  addBox(group, [0.4, 0.1, 0.034], [0, -0.62, 0.131], colors.red, 'FlavorRule')
  return group
}

async function exportGlb(name, scene) {
  const exporter = new GLTFExporter()
  const data = await new Promise((resolve, reject) => {
    exporter.parse(scene, resolve, reject, { binary: true, onlyVisible: true })
  })
  await writeFile(new URL(`../public/models/${name}`, import.meta.url), Buffer.from(data))
}

await mkdir(new URL('../public/models/', import.meta.url), { recursive: true })
await Promise.all([
  exportGlb('brand-box.glb', createBrandBox()),
  exportGlb('web-carton.glb', createWebCarton()),
  exportGlb('motion-can.glb', createMotionCan()),
  exportGlb('campaign-pouch.glb', createCampaignPouch()),
])

console.log('Generated four GLB service packages in public/models')
