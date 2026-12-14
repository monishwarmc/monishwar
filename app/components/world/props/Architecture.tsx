"use client";
import { Shape, Vector2 } from "three";
import { useMemo } from "react";
import { metres } from "@/app/constants/world.constants";
const brass = "#ce9253";
// Local coordinates are metres. Intern the outline while parents change slides.
function Facet({
  points,
  depth,
  color,
  z = 0,
  lit = false,
}: {
  points: number[][];
  depth: number;
  color: string;
  z?: number;
  lit?: boolean;
}) {
  const key = JSON.stringify(points);
  const args = useMemo(() => {
    const outline: number[][] = JSON.parse(key);
    const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
    return [shape, { depth, bevelEnabled: false }] as const;
  }, [key, depth]);
  return (
    <mesh position-z={z - depth / 2}>
      <extrudeGeometry args={args} />
      {lit ? (
        <meshBasicMaterial color={color} />
      ) : (
        <meshStandardMaterial
          color={color}
          metalness={0.36}
          roughness={0.42}
          flatShading
        />
      )}
    </mesh>
  );
}

export function Crest() {
  return (
    <group scale={metres(1)}>
      {[0, 1].map((i) => (
        <group key={i} scale={[1 - i * 0.06, 1 - i * 0.13, 1]}>
          <Facet
            points={[
              [-1.78, 0],
              [-1.22, 0.48],
              [0, 0.67],
              [1.22, 0.48],
              [1.78, 0],
              [1.22, -0.48],
              [0, -0.67],
              [-1.22, -0.48],
            ]}
            color={i ? "#103d38" : brass}
            depth={0.09}
            z={i * 0.06 - 0.09}
          />
        </group>
      ))}
    </group>
  );
}
