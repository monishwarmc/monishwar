"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { metres } from "@/app/constants/world.constants";

const mint = "#65f9da",
  gold = "#ffd18b",
  lilac = "#bea2ff";
const tau = 2 * Math.PI;

// The parent dial supplies the rotation. Breaks separate the hour sectors.
export function StarDial() {
  return (
    <group scale={metres(1)}>
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} rotation={[0, 0, (i * tau) / 12]}>
          <mesh>
            <ringGeometry args={[4.04, 4.14, 12, 1, 0.035, tau / 12 - 0.07]} />
            <meshBasicMaterial color={i % 3 ? lilac : gold} side={2} />
          </mesh>
          <mesh
            position={[4.3, 0, 0.04]}
            scale={i % 3 ? [0.19, 0.045, 0.045] : [0.48, 0.16, 0.12]}
          >
            <octahedronGeometry />
            <meshBasicMaterial color={i % 3 ? mint : gold} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SkillOrbit() {
  const orbit = useRef<Group>(null);
  useFrame((_, dt) => {
    if (orbit.current) orbit.current.rotation.y += Math.min(dt, 0.05) * 0.18;
  });
  return (
    <group scale={metres(1)}>
      <group ref={orbit} position={[0, 2.6, 0]}>
        {[-1, 1].map((side) => (
          <group key={side} rotation={[Math.PI / 2 + side * 0.31, 0, 0]}>
            <mesh>
              <torusGeometry args={[2.25, 0.012, 5, 96]} />
              <meshBasicMaterial color={side === 1 ? mint : gold} />
            </mesh>
            {[0, 1, 2, 3].map((i) => (
              <group
                key={i}
                rotation={[0, 0, ((i + (side === 1 ? 0.5 : 0)) * tau) / 4]}
              >
                <mesh position={[2.25, 0, 0]} scale={[0.105, 0.105, 0.23]}>
                  <octahedronGeometry />
                  <meshStandardMaterial
                    color={gold}
                    emissive={side === 1 ? mint : gold}
                    emissiveIntensity={0.75}
                    flatShading
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.85, 2.02, 64]} />
        <meshBasicMaterial color={mint} transparent opacity={0.58} />
      </mesh>
    </group>
  );
}
