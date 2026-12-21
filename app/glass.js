import * as T from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import model from "./zs-model.json";
export function glass(scene, rig) {
  const group = new T.Group(),
    amount = { value: 0 },
    time = { value: 0 };
  rig.add(group);
  const source = [],
    target = [],
    random = Math.random;
  for (const [index, { vertices, indices }] of model.entries()) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        transparent: true,
        uniforms: { amount, time, letter: { value: index } },
        vertexShader: `
 varying vec3 p,n,local;
 void main(){vec4 q=modelViewMatrix*vec4(position,1.);local=position;p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}`,
        fragmentShader: `
 varying vec3 p,n,local;
 uniform float letter,time,amount;
 float band(float a,float w){return exp(-abs(a)/w);}
 void main(){
 vec3 N=normalize(n),V=normalize(-p),R=reflect(-V,N),T=refract(-V,N,.69);
 float f=clamp(dot(N,V),0.,1.);
 float k=letter*.76+.22*smoothstep(-1.6,1.6,local.x+local.y);
 vec3 dye=mix(vec3(.008,.22,1.),vec3(.43,.025,1.),k);
 vec3 ice=mix(vec3(.28,.92,1.),vec3(.99,.48,1.),k);
 float u=local.y-.46*local.x+.27*sin(local.x*1.65+time*.55)+R.x*.85;
 float w=sin(u*2.7+T.y*4.+time*.27);
 float s=dot(R,normalize(vec3(.58,.78,.23)));
 vec3 col=dye*(.41+.38*w+.24*N.y)+vec3(.016,.022,.087);
 col+=ice*(.42*band(w-.88,.17)+.51*band(u-.12,.048));
 col+=dye*(band(s-.51,.092)+.85*band(s+.46,.11));
 col+=vec3(.93,.97,1.)*(band(s-.53,.045)+.82*band(s+.4,.04)+.64*band(w-.94,.038));
 col+=ice*(1.12*pow(1.-f,1.45)+.76*band(f-.88,.052));
 float dissolve=smoothstep(.02,.51,amount+.047*sin(12.*u)+.08*local.x-.14);
 gl_FragColor=vec4(col,(.9+.1*(1.-f))*(1.-dissolve));
 }`,
      }),
    );
    group.add(mesh);
    const sampler = new MeshSurfaceSampler(mesh).build(),
      pt = new T.Vector3();
    for (let i = 0; i < (innerWidth < 700 ? 2200 : 4500); i++) {
      sampler.sample(pt);
      source.push(...pt.toArray());
      const a = random() * 6.283,
        r = 0.3 + random() * 5;
      target.push(r * Math.cos(a), r * Math.sin(a), random() * 6 - 3);
    }
  }
  const dust = new T.BufferGeometry();
  dust.setAttribute("position", new T.Float32BufferAttribute(source, 3));
  dust.setAttribute("goal", new T.Float32BufferAttribute(target, 3));
  const stars = new T.Points(
    dust,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      uniforms: { amount, time },
      vertexShader: `
 attribute vec3 goal;uniform float amount,time;varying vec3 tint;
 void main(){
 float h=fract(goal.x*132.5);
 float t=smoothstep(.03,1.,amount*(.84+.54*h));
 vec3 p=mix(position,goal,t);
 float a=t*(.8+.22*sin(time*.8+h));
 p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
 vec4 q=modelViewMatrix*vec4(p,1.);
 tint=mix(vec3(.12,.55,1.),vec3(.7,.19,1.),smoothstep(-1.,1.,position.x))*(.5+.5*h)*smoothstep(.0,.32,amount);
 gl_PointSize=(2.8+5.*h)*9./(-q.z);
 gl_Position=projectionMatrix*q;
 }`,
      fragmentShader: `varying vec3 tint;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(tint*1.7,min(1.,exp(-r*7.)+exp(-r*r*100.))*smoothstep(0.,.2,tint.b));}`,
    }),
  );
  stars.renderOrder = 4;
  group.add(stars);
  const galaxy = new T.BufferGeometry(),
    pts = [];
  for (let i = 0; i < 1250; i++) {
    const r = 1.6 + random() * 5,
      a = (i % 3) * 2.094 + r * 0.82 + random() * 0.65;
    pts.push(
      Math.cos(a) * r,
      Math.sin(a) * r * 0.69 + (random() - 0.5) * 1.5,
      -random() * 4,
    );
  }
  galaxy.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  const field = new T.Points(
    galaxy,
    new T.PointsMaterial({
      color: 0x9caaff,
      size: 0.029,
      transparent: true,
      opacity: 0.65,
    }),
  );
  scene.add(field);
  return (active, t, d, x, y) => {
    group.visible = active;
    group.rotation.set(
      -0.14 + 0.09 * Math.sin(t * 0.7),
      -0.23 + 0.19 * Math.sin(t * 0.57) + d * 0.74,
      0.055 + 0.04 * Math.sin(t * 0.5),
    );
    group.position.y = 0.065 * Math.sin(t * 1.12);
    amount.value = d;
    time.value = t;
    stars.visible = d > 0.001;
    field.rotation.set(0.1 - y * 0.26, x * 0.36, 0.18 + t * 0.019 + d * 0.2);
  };
}
