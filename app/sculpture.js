import { glass } from "./glass";
import { gsap } from "gsap";
import * as T from "three";

// Shading in view space keeps the strip lights stationary as the knot turns.
const vertexShader = `
varying vec3 p,n;
varying vec2 v;
void main(){
 vec4 q=modelViewMatrix*vec4(position,1.);
 p=q.xyz; n=normalMatrix*normal;v=uv;
 gl_Position=projectionMatrix*q;
}`;
const fragmentShader = `
varying vec3 p,n;
varying vec2 v;
uniform float time;
float line(float d,float w){return exp(-abs(d)/w);}
void main(){
 vec3 N=normalize(n),V=normalize(-p);
 vec3 R=reflect(-V,N);
 float k=6.2831853;
 float u=v.x*k, a=v.y*k;
 float facing=clamp(dot(N,V),0.,1.);
 float rim=pow(1.-facing,2.);
 float mixv=smoothstep(-1.,1.,.51*p.x+.32*p.y+.52*sin(3.*u+time*.56));
 vec3 base=mix(vec3(.015,.26,1.),vec3(.58,.065,1.),mixv);
 vec3 ice=mix(vec3(.29,.83,1.),vec3(.96,.55,1.),mixv);
 float light=dot(R,normalize(vec3(.4,.96,.16)))+.14*sin(2.*u);
 float band=cos(a*3.+u*4.+.7*sin(u*3.));
 float hair=sin(a*105.+u*210.+6.*sin(u*3.));
 float edge=abs(sin(a*4.+u*8.+.25*sin(u*3.)));
 float stripe=sin(u*3.-time*1.35+a*.0);
 float glow=.26+.19*band+.17*N.y+.12*sin(2.*u-a);
 vec3 col=base*max(.09,glow)+vec3(.015,.015,.065);
 col+=base*(.53*line(light-.43,.23)+.5*line(light+.74,.16));
 col+=ice*(.82*line(light-.45,.045)+.56*line(light+.75,.022));
 col+=ice*(.53*line(edge,.085)+.055*hair)*(.8+.2*stripe);
 col+=ice*line(edge,.028)*pow(max(0.,stripe),6.)*1.7;
 col+=vec3(.81,.87,1.)*pow(max(0.,dot(R,normalize(vec3(-.6,.5,.5)))),13.);
 col+=ice*rim*1.25+base*.32*pow(1.-facing,.5);
 col*=.65+.35*smoothstep(-10.,-7.,p.z);
 gl_FragColor=vec4(col,1.);
}`;

export function mount(canvas, paused) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 60);
  const mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { time: { value: 0 } },
  });
  const geometryFor = (index) => {
    if (index === 1) return new T.TorusKnotGeometry(1.38, 0.29, 440, 44, 3, 5);
    if (index === 2) return new T.TorusKnotGeometry(1.35, 0.245, 580, 40, 4, 7);
    return new T.TorusKnotGeometry(1.37, 0.51, 320, 64, 2, 3);
  };
  const shape = new T.Mesh(geometryFor(0), mat);
  const rig = new T.Group();
  rig.add(shape);
  scene.add(rig);
  const updateGlass = glass(scene, rig),
    intro = { d: paused ? 0 : 1 };
  let distance = 9;
  shape.visible = false;
  const tween = gsap.to(intro, {
    d: 0,
    duration: 1.9,
    ease: "power2.inOut",
    delay: 0.12,
  });
  const tracks = [];
  for (let j = 0; j < 2; j++) {
    const ring = new T.Group(),
      r = 3.12 + j * 0.23;
    ring.rotation.z = j ? -0.46 : 0.45;
    ring.rotation.x = 1.27 + j * 0.15;
    ring.rotation.order = "ZXY";
    const path = new T.BufferGeometry().setFromPoints(
      Array.from(
        { length: 192 },
        (_, i) =>
          new T.Vector3(
            r * Math.cos((i * Math.PI) / 96),
            r * Math.sin((i * Math.PI) / 96),
            0,
          ),
      ),
    );
    ring.add(
      new T.LineLoop(
        path,
        new T.LineBasicMaterial({
          color: j ? 0x9861ff : 0x588eff,
          transparent: true,
          opacity: 0.32,
        }),
      ),
    );
    const dot = new T.Mesh(
      new T.SphereGeometry(0.044, 16, 12),
      new T.MeshBasicMaterial({ color: j ? 0xd4aaff : 0x90dfff }),
    );
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: haloMap(),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    halo.scale.setScalar(0.52);
    dot.add(halo);
    ring.add(dot);
    scene.add(ring);
    tracks.push({ dot, r });
  }
  function haloMap() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d"),
      g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, "#dfecff");
    g.addColorStop(0.24, "#748bff99");
    g.addColorStop(1, "#724dff00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }
  let t = 0,
    last = 0,
    frame = 0,
    visible = true,
    down = false,
    oldX = 0,
    oldY = 0,
    X = 0,
    Y = 0,
    dx = 0,
    dy = 0,
    scroll = 0;
  const ac = new AbortController(),
    on = (el, event, fn) =>
      el.addEventListener(event, fn, { signal: ac.signal });
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!paused && now - last < 1000 / 48) {
      wake();
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused && !down) t += dt;
    mat.uniforms.time.value = t;
    const lerp = paused ? 1 : 1 - Math.exp(-9 * dt);
    rig.rotation.y += (X + dx - rig.rotation.y) * lerp;
    rig.rotation.x += (Y + dy - rig.rotation.x) * lerp;
    shape.rotation.set(
      0.28 + 0.32 * Math.sin(t * 0.51),
      -0.18 + 0.48 * Math.sin(t * 0.46),
      0.34 + t * 0.18 + scroll,
    );
    tracks.forEach(({ dot, r }, j) => {
      const a = t * (j ? -0.64 : 0.45) + (j ? 3.6 : 0.16);
      dot.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    });
    const section = canvas.closest("#top");
    const mobile = canvas.clientWidth < 801 && window.innerWidth <= 800;
    const y = Math.max(
      0,
      window.scrollY - (mobile ? canvas.parentElement.offsetTop * 0.53 : 0),
    );
    const progress =
      paused || shape.visible
        ? 0
        : Math.min(1, y / (section.offsetHeight * (mobile ? 0.42 : 0.51)));
    const d = Math.max(progress, intro.d);
    camera.position.z = distance * (1 - 0.12 * progress);
    canvas.style.translate =
      "0 " + (mobile ? 0 : progress * section.offsetHeight * 0.24) + "px";
    updateGlass(!shape.visible, t, d, dx, dy);
    renderer.render(scene, camera);
    if (!paused) wake();
  }
  function wake() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5, 1200 / w));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    distance = Math.max(7.7, 9.12 / camera.aspect);
    camera.updateProjectionMatrix();
    wake();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });
  io.observe(canvas);
  on(document, "visibilitychange", wake);
  on(canvas, "pointerdown", (e) => {
    down = true;
    oldX = e.clientX;
    oldY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas, "pointermove", (e) => {
    if (down) {
      X += (e.clientX - oldX) * 0.013;
      Y += (e.clientY - oldY) * 0.012;
      oldX = e.clientX;
      oldY = e.clientY;
      wake();
    } else if (!paused) {
      dx = (e.offsetX / canvas.clientWidth - 0.5) * 0.95;
      dy = (e.offsetY / canvas.clientHeight - 0.5) * 0.88;
    }
  });
  on(canvas, "lostpointercapture", () => {
    down = false;
    wake();
  });
  on(canvas, "pointerleave", () => {
    dx = dy = 0;
  });
  on(canvas, "keydown", (e) => {
    if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      X += e.key === "ArrowRight" ? 0.3 : e.key === "ArrowLeft" ? -0.3 : 0;
      Y += e.key === "ArrowUp" ? -0.3 : e.key === "ArrowDown" ? 0.3 : 0;
      wake();
    }
  });
  on(window, "scroll", () => {
    if (!paused && visible) scroll = Math.min(window.scrollY / 900, 1);
  });
  on(canvas, "webglcontextrestored", wake);
  wake();
  return {
    choose(index) {
      shape.geometry.dispose();
      shape.geometry = geometryFor(index);
      shape.visible = index !== 0;
      intro.d = 0;
      tween.kill();
      X = Y = dx = dy = t = 0;
      rig.rotation.set(0, 0, 0);
      wake();
    },
    toggle(value) {
      paused = value;
      if (value) {
        tween.kill();
        intro.d = 0;
      }
      wake();
    },
    dispose() {
      tween.kill();
      ac.abort();
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
