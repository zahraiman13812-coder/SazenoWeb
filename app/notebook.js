"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { RoundedBox } from "@react-three/drei/core/RoundedBox.js";
import { useEffect, useRef, useState } from "react";
import { SRGBColorSpace, TextureLoader } from "three";
function Device({ map, angle, moving }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (moving)
      ref.current.position.y =
        0.28 + 0.065 * Math.sin(clock.elapsedTime * 1.35);
  });
  return (
    <group position={[0, 0.28, 0]} ref={ref} rotation={[0.135, angle, 0]}>
      <RoundedBox args={[4.2, 2.7, 0.125]} radius={0.058} smoothness={3}>
        <meshStandardMaterial color="#272d55" metalness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[4, 2.49]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <RoundedBox
        args={[4.4, 0.136, 2.44]}
        radius={0.065}
        position={[0, -1.37, 1.14]}
      >
        <meshStandardMaterial color="#727aaa" metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, -1.295, 0.81]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.9, 1.3]} />
        <meshStandardMaterial color="#101121" />
      </mesh>
      <mesh position={[0, -1.295, 1.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 0.67]} />
        <meshStandardMaterial color="#50587b" />
      </mesh>
    </group>
  );
}
export default function Notebook({ src, angle, moving }) {
  const [map, assign] = useState(null);
  useEffect(() => {
    let alive = true;
    const tex = new TextureLoader().load(src, (t) => {
      if (alive) {
        t.colorSpace = SRGBColorSpace;
        assign(t);
      }
    });
    return () => {
      alive = false;
      tex.dispose();
    };
  }, [src]);
  if (!map) return null;
  return (
    <div className="machine">
      <Canvas
        frameloop={moving ? "always" : "demand"}
        dpr={[1, 1.4]}
        camera={{ position: [0, 0, 9.55], fov: 31 }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 6, 6]} intensity={3} />
        <pointLight position={[-3, 1, 1]} color="#905aff" intensity={30} />
        <Device {...{ map, angle, moving }} />
        {moving && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.18}
              luminanceThreshold={0.88}
              mipmapBlur
              levels={3}
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
