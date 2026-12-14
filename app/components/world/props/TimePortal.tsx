"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { CHAPTERS, STATION_NAMES } from "@/app/constants/portfolio.constants";
import { Block, Halo, Exhibit, Label, Picture, ice } from "./Exhibit";
function Chapter({ item }: { item: (typeof CHAPTERS)[number] }) {
  const hand = useRef<Group>(null),
    marker = useRef<Group>(null),
    work = item.id === "experience",
    c = item.color;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (hand.current) hand.current.rotation.z = -t * 0.17;
    if (marker.current) marker.current.position.x = 3.42 * Math.sin(t * 0.68);
  });
  return (
    <Exhibit id={item.id} title={STATION_NAMES[item.id]} w={9} h={7}>
      <group position={[0, 3.3, -0.52]}>
        <Halo p={[0, 0, 0]} r={3.22} t={0.055} c={c} />
        <group ref={hand}>
          {Array.from({ length: 24 }, (_, i) => (
            <group key={i} rotation-z={(i * Math.PI) / 12}>
              <Block
                p={[0, 3.03, 0]}
                d={[0.065, i % 6 ? 0.16 : 0.43, 0.1]}
                c={c}
              />
            </group>
          ))}
        </group>
      </group>
      <Block p={[0, 2.88, 0]} d={[5.64, 4.26, 0.46]} c="#14213b" />
      <Picture p={[0, 3.57, 0.25]} w={5.4} h={2.52} url={item.picture} />
      <Block p={[-2.06, 1.72, 0.26]} d={[0.97, 0.97, 0.08]} c="#ffffff" />
      <Picture p={[-2.06, 1.72, 0.32]} w={0.87} h={0.87} url={item.logo} />
      <Label p={[0.52, 1.95, 0.3]} size={0.39}>
        {item.title}
      </Label>
      <Label p={[0.52, 1.46, 0.3]} size={0.225} color={c}>
        {item.sub}
      </Label>
      <Label p={[0, 5.52, 0.14]} color={c} size={0.34}>
        {STATION_NAMES[item.id].toUpperCase()}
      </Label>
      {[-1, 1].map((i) => (
        <group key={i} position={[i * 3.38, 0, 0]}>
          {work ? (
            <>
              {[0, 1].map((j) => (
                <group key={j} position={[j * i * 0.57, 0, -j * 0.25]}>
                  <mesh position-y={2.2 + j * 0.53}>
                    <cylinderGeometry args={[0.18, 0.34, 4.4 + j * 1.06, 12]} />
                    <meshStandardMaterial color="#486075" />
                  </mesh>
                  {[1, 2, 3, 4].map((y) => (
                    <Block
                      key={y}
                      p={[0, y + j * 0.94, 0]}
                      d={[0.56, 0.095, 0.56]}
                      c={c}
                    />
                  ))}
                  <mesh position-y={4.46 + j * 1.06}>
                    <sphereGeometry args={[0.105, 8, 6]} />
                    <meshBasicMaterial color="#ff6040" />
                  </mesh>
                </group>
              ))}
            </>
          ) : (
            <>
              <mesh position-y={2.59}>
                <cylinderGeometry args={[0.26, 0.35, 4.37, 12]} />
                <meshStandardMaterial color="#bcbae1" flatShading />
              </mesh>
              {[0.5, 4.8, 5].map((y) => (
                <Block key={y} p={[0, y, 0]} d={[0.9, 0.18, 0.94]} c={c} />
              ))}
            </>
          )}
        </group>
      ))}
      {!work && (
        <group>
          {[-1, 1].map((i) => (
            <group key={i} position={[i * 1.98, 5.8, 0]} rotation-z={-i * 0.34}>
              <Block p={[0, 0, 0]} d={[4.26, 0.22, 1]} c={c} />
            </group>
          ))}
        </group>
      )}
      <Block p={[0, 0.39, 0]} d={[8.35, 0.74, 1.36]} />
      <Block p={[0, 0.66, 0.71]} d={[7, 0.04, 0.04]} c={c} />
      {[-3.44, -1.72, 0, 1.72, 3.44].map((x) => (
        <mesh key={x} position={[x, 0.66, 0.74]}>
          <octahedronGeometry args={[0.105]} />
          <meshBasicMaterial color={ice} />
        </mesh>
      ))}
      <group ref={marker} position={[0, 0.66, 0.8]}>
        <Halo p={[0, 0, 0]} r={0.17} c={c} />
      </group>
      <Label p={[0, 0.29, 0.72]} size={0.23}>
        {item.year}
      </Label>
    </Exhibit>
  );
}
export default function TimePortal() {
  return (
    <>
      {CHAPTERS.map((item) => (
        <Chapter key={item.id} item={item} />
      ))}
    </>
  );
}
