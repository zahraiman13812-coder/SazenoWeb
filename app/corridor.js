import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { SunLight } from "three/addons/lights/SunLight.js";
import { LightProbeGridWebGL } from "three/addons/lighting/LightProbeGridWebGL.js";
import { Sky } from "three/addons/objects/Sky.js";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import atlas from "./probes.json";

// The light field comes from the same world coordinates in design/sponza.js.
function lighting(scene, renderer) {
  const sky = new Sky();
  sky.scale.setScalar(450000);
  const u = sky.material.uniforms;
  u.turbidity.value = 10;
  u.rayleigh.value = 2;
  u.mieCoefficient.value = 0.005;
  u.mieDirectionalG.value = 0.8;
  if (u.showSunDisc) u.showSunDisc.value = false;
  const sun = new SunLight(0x697cff, 4.2);
  sun.position.setFromSphericalCoords(
    1,
    Math.PI / 6,
    T.MathUtils.degToRad(-75),
  );
  u.sunPosition.value.copy(sun.position);
  scene.add(sky, sun, new T.HemisphereLight(0x6179ff, 0x542198, 0.55));
  if (renderer.extensions.has("OES_texture_float_linear")) {
    const grid = new LightProbeGridWebGL(23.3, 12.8, 10.5, 5, 3, 3);
    grid.position.set(-0.5, 6, -0.3);
    grid.updateBoundingBox();
    const texture = new T.Data3DTexture(new Float32Array(atlas), 5, 3, 35);
    texture.type = T.FloatType;
    texture.minFilter = texture.magFilter = T.LinearFilter;
    texture.needsUpdate = true;
    grid.texture = texture;
    scene.add(grid);
  }
  for (let x = -8; x <= 8; x += 4) {
    const side = x % 8 === 0 ? 1 : -1;
    const light = new T.PointLight(side > 0 ? 0x369aff : 0xab46ff, 36, 9);
    light.position.set(x, 2.4, side * 1.52);
    scene.add(light);
  }
}
function guideLights(scene, resolution) {
  for (const sign of [-1, 1]) {
    const geometry = new MeshLineGeometry();
    geometry.setPoints(
      Array.from(
        { length: 110 },
        (_, i) =>
          new T.Vector3(
            -11 + i * 0.19,
            0.095,
            sign * (1.12 + 0.05 * Math.sin(i * 0.18)),
          ),
      ),
    );
    for (const [width, opacity] of [
      [0.015, 0.78],
      [0.054, 0.12],
    ]) {
      const material = new MeshLineMaterial({
        resolution,
        color: sign > 0 ? 0x63dcff : 0xc58cff,
        lineWidth: width,
        opacity,
        sizeAttenuation: 1,
      });
      material.uniforms.resolution.value = resolution;
      material.side = T.DoubleSide;
      material.forceSinglePass = true;
      material.transparent = true;
      material.depthWrite = false;
      material.blending = T.AdditiveBlending;
      const strip = new T.Mesh(geometry, material);
      strip.frustumCulled = false;
      scene.add(strip);
    }
  }
}
export async function walk(canvas, signal) {
  const response = await fetch("/atrium.glb", { signal });
  if (!response.ok) throw Error("Missing atrium");
  const { scene: model } = await new GLTFLoader().parseAsync(
    await response.arrayBuffer(),
    "",
  );
  if (signal.aborted) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(67, 1, 0.05, 1000),
    resolution = new T.Vector2();
  let frame = 0;
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
        o.texture?.dispose();
      });
      renderer.dispose();
    },
    { once: true },
  );
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;
  scene.fog = new T.FogExp2(0x131033, 0.032);
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.material.dispose();
    o.material = new T.MeshStandardMaterial({
      color: new T.Color(0.31, 0.3, 0.49),
      roughness: 0.56,
      metalness: 0.15,
      side: T.DoubleSide,
    });
  });
  scene.add(model);
  lighting(scene, renderer);
  guideLights(scene, resolution);
  const passage = document.querySelector(".passage");
  let goal = 0,
    progress = 0,
    previous = 0,
    end = 1,
    max = 1;
  function measure() {
    end = Math.max(
      1,
      passage.offsetTop + passage.offsetHeight - innerHeight * 0.44,
    );
    max = Math.max(
      end + 1,
      document.documentElement.scrollHeight - innerHeight,
    );
  }
  function scroll() {
    const y = Math.max(0, scrollY);
    goal = Math.min(
      1,
      0.64 * Math.min(1, y / end) + 0.36 * Math.max(0, (y - end) / (max - end)),
    );
    wake();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(
      1.25,
      devicePixelRatio,
      Math.sqrt((w < 750 ? 510000 : 1080000) / (w * h)),
    );
    resolution.set(Math.round(w * ratio), Math.round(h * ratio));
    renderer.setSize(resolution.x, resolution.y, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 82 : 67;
    camera.updateProjectionMatrix();
    measure();
    scroll();
  }
  function wake() {
    if (!frame && !signal.aborted && !document.hidden)
      frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    const dt = Math.max(0.001, Math.min(0.08, (now - previous) / 1000));
    previous = now;
    progress += (goal - progress) * (1 - Math.exp(-11 * dt));
    if (Math.abs(goal - progress) < 0.00015) progress = goal;
    const x = -10.25 + progress * 18.1,
      z = 0.32 * Math.sin(progress * Math.PI * 2) - 0.08;
    const y = 1.67 + 0.12 * Math.sin(progress * Math.PI * 3);
    camera.position.set(x, y, z);
    camera.lookAt(
      x + 6,
      y + 0.87 + 0.37 * Math.sin(progress * Math.PI),
      -0.18 + 0.32 * Math.sin(progress * Math.PI * 2 + 0.6),
    );
    renderer.render(scene, camera);
    canvas.dataset.distance = (x + 10.25).toFixed(2);
    if (progress !== goal) wake();
  }
  const on = (el, event, fn) =>
    el.addEventListener(event, fn, { signal, passive: true });
  on(window, "scroll", scroll);
  on(window, "resize", resize);
  on(document, "visibilitychange", wake);
  const observer = new ResizeObserver(() => {
    measure();
    scroll();
  });
  observer.observe(document.body);
  observer.observe(passage);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  resize();
  progress = goal;
  cancelAnimationFrame(frame);
  paint(performance.now());
}
