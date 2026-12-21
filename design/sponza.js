// Adapted from the supplied three.js webgl_lightprobes_sponza example.
// Run in a browser via the bundled design/sponza.html, outside the live site.
import * as THREE from "three";
import { SunLight } from "three/addons/lights/SunLight.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Sky } from "three/addons/objects/Sky.js";
import { LightProbeGridWebGL } from "three/addons/lighting/LightProbeGridWebGL.js";

const base =
  "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Sponza/glTF/";
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 1.8, 0.1, 1000);
camera.position.set(-10.25, 4.99, 0.4);
camera.rotation.set(1.6505, -1.5008, 1.6507);
camera.position.set(-10, 1.8, 0);
camera.lookAt(4, 4, 0);
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(1980, 1100);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.78;
document.body.appendChild(renderer.domElement);
const sky = new Sky();
sky.scale.setScalar(450000);
scene.add(sky);
const u = sky.material.uniforms;
u.turbidity.value = 10;
u.rayleigh.value = 2;
u.mieCoefficient.value = 0.005;
u.mieDirectionalG.value = 0.8;
if (u.showSunDisc) u.showSunDisc.value = false;
const sun = new SunLight(0x697cff, 13);
sun.castShadow = true;
sun.shadow.camera.far = 50;
sun.shadow.mapSize.setScalar(1024);
sun.position.setFromSphericalCoords(
  1,
  Math.PI / 6,
  THREE.MathUtils.degToRad(-75),
);
u.sunPosition.value.copy(sun.position);
scene.add(sun);
scene.add(new THREE.HemisphereLight(0x6179ff, 0x542198, 0.55));
for (let x = -9; x < 13; x += 5) {
  for (let side of [-1, 1]) {
    const light = new THREE.PointLight(side > 0 ? 0x297fff : 0x9b48ff, 26, 10);
    light.position.set(x, 3.8, side * 2.35);
    scene.add(light);
  }
}
async function render() {
  const json = await (await fetch(base + "Sponza.gltf")).json();
  // Geometry only. Unify all original PBR maps into a blue stone finish.
  delete json.textures;
  delete json.images;
  delete json.samplers;
  json.materials = json.materials.map(() => ({
    doubleSided: true,
    pbrMetallicRoughness: {
      baseColorFactor: [0.32, 0.32, 0.5, 1],
      metallicFactor: 0.14,
      roughnessFactor: 0.54,
    },
  }));
  const { scene: model } = await new GLTFLoader().parseAsync(
    JSON.stringify(json),
    base,
  );
  model.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  scene.add(model);
  const size = new THREE.Box3()
    .setFromObject(model)
    .getSize(new THREE.Vector3());
  const grid = new LightProbeGridWebGL(23.3, 12.8, 10.5, 5, 3, 3);
  grid.position.set(-0.5, 6, -0.3);
  scene.add(grid);
  renderer.render(scene, camera);
  console.log("first");
  const { x, y, z } = grid.resolution,
    total = x * y * z;
  for (let start = 0; start < total; start += 4) {
    grid.bake(renderer, scene, {
      cubemapSize: 16,
      near: 0.05,
      far: 2 * Math.max(size.x, size.y, size.z),
      start,
      count: Math.min(4, total - start),
      pass: 0,
    });
    await new Promise(requestAnimationFrame);
  }
  renderer.render(scene, camera);
  window.saveFrame = () => renderer.domElement.toDataURL("image/webp", 0.94);
  // Persist the original per-probe SH atlas for reuse from any camera position.
  const gl = renderer.getContext();
  const atlas = [];
  for (let layer = 0; layer < 35; layer++) {
    renderer.setRenderTarget(grid._renderTarget, layer);
    const slice = new Float32Array(5 * 3 * 4);
    gl.readPixels(0, 0, 5, 3, gl.RGBA, gl.FLOAT, slice);
    atlas.push(...slice);
  }
  renderer.setRenderTarget(null);
  window.probeAtlas = atlas.map((v) => +v.toFixed(5));
  const save = document.createElement("a");
  save.href = URL.createObjectURL(
    new Blob([JSON.stringify(window.probeAtlas)], { type: "application/json" }),
  );
  save.download = "probes.json";
  save.textContent = "Save light probes · ";
  document.body.prepend(save);
  window.view = (x, y, z, tx, ty, tz) => {
    camera.position.set(x, y, z);
    camera.lookAt(tx, ty, tz);
    renderer.render(scene, camera);
    return window.saveFrame();
  };
  const link = document.createElement("a");
  link.href = window.saveFrame();
  link.download = "sponza.webp";
  link.textContent = "Save Sponza";
  document.body.prepend(link);
  console.log("complete");
}
render().catch((e) => console.error(e.stack));
