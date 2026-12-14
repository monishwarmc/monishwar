"use client";
import { COPY } from "../../../constants/portfolio.constants";

import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useRef } from "react";
import { metres } from "@/app/constants/world.constants";
import { sites, type Site } from "../visit";
import { useInteractable } from "../useInteractable";
import type { ReactNode } from "react";

export const gold = "#fbc27b",
  ice = "#89f9e2",
  night = "#102435";
export type XYZ = [number, number, number];
export function Exhibit({
  id,
  title,
  w,
  h,
  children,
}: {
  id: Site;
  title: string;
  w: number;
  h: number;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null),
    site = sites[id];
  useInteractable({
    id,
    label: title,
    ref,
    radius: metres(id === "certificates" ? 10 : 7),
    verb: COPY.uiExplore,
    cameraFocus: {
      offset: [0, metres(h * 0.48), 0],
      distance: metres(w * 1.12),
      pitch: 0.08,
      frameSize: [metres(w + 0.8), metres(h + 0.8)],
    },
  });
  return (
    <group ref={ref} position={site.position} rotation-y={site.facing}>
      <group scale={metres(1)}>{children}</group>
    </group>
  );
}
export function Label({
  p,
  size = 0.24,
  color = "#fffbec",
  children,
  width = 8,
}: {
  p: XYZ;
  size?: number;
  color?: string;
  children: string;
  width?: number;
}) {
  return (
    <Text
      font="/fonts/DejaVuSans.ttf"
      position={p}
      fontSize={size}
      maxWidth={width}
      textAlign="center"
      color={color}
      anchorX="center"
      anchorY="middle"
      material-toneMapped={false}
      outlineColor="#061320"
      outlineWidth={0.008}
    >
      {children}
    </Text>
  );
}
export function Picture({
  url,
  w,
  h,
  p,
  round = false,
}: {
  url: string;
  w: number;
  h: number;
  p: XYZ;
  round?: boolean;
}) {
  const texture = useTexture(url, (t) => {
    (t as THREE.Texture).colorSpace = THREE.SRGBColorSpace;
  });
  const img = texture.image as HTMLImageElement;
  const ratio = img.width / img.height;
  return (
    <mesh position={p}>
      {round ? (
        <circleGeometry args={[w / 2, 64]} />
      ) : (
        <planeGeometry
          args={[Math.min(w, h * ratio), Math.min(h, w / ratio)]}
        />
      )}
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.1}
        toneMapped={false}
      />
    </mesh>
  );
}
export function Block({ p, d, c = night }: { p: XYZ; d: XYZ; c?: string }) {
  return (
    <mesh position={p}>
      <boxGeometry args={d} />
      <meshStandardMaterial color={c} roughness={0.42} metalness={0.23} />
    </mesh>
  );
}
export function Halo({
  p,
  r,
  c = ice,
  t = 0.035,
}: {
  p: XYZ;
  r: number;
  c?: string;
  t?: number;
}) {
  return (
    <mesh position={p}>
      <torusGeometry args={[r, t, 6, 72]} />
      <meshBasicMaterial color={c} toneMapped={false} />
    </mesh>
  );
}
export function Plinth({ r }: { r: number }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position-y={0.1 + i * 0.18}>
          <cylinderGeometry
            args={[r - i * 0.16, r - i * 0.16 + 0.08, 0.19, 32]}
          />
          <meshStandardMaterial
            color={i === 1 ? gold : night}
            metalness={0.5}
            roughness={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}
