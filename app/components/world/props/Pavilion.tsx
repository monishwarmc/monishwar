"use client";
import { Label, Block, Halo, gold, ice } from "./Exhibit";
import { COPY } from "@/app/constants/portfolio.constants";
import { beamVertices } from "./beam";
import { useMemo } from "react";
import { metres } from "@/app/constants/world.constants";
import { sites } from "../visit";
import * as T from "three";

function Portico() {
  return (
    <>
      {/* Glazed vault on the existing bronze ribs. */}
      <mesh position={[0, 6.47, 3.18]} rotation-x={Math.PI / 2} scale-z={0.435}>
        <cylinderGeometry
          args={[6.16, 6.16, 7.05, 48, 1, true, Math.PI / 2, Math.PI]}
        />
        <meshStandardMaterial
          color="#83ccd8"
          transparent
          opacity={0.19}
          depthWrite={false}
          side={T.DoubleSide}
        />
      </mesh>
      <Block p={[0, 6.22, 6.68]} d={[13.14, 0.19, 0.98]} c="#f8e3bb" />
      <Block p={[0, 7.12, 6.68]} d={[13.54, 0.23, 1.04]} c="#f8e3bb" />
      <Block p={[0, 7.29, 6.68]} d={[13.7, 0.095, 1.15]} c={gold} />
      {[-1, 1].map((sign) => (
        <group key={sign}>
          <group
            position={[sign * 3.31, 8.17, 6.75]}
            rotation-z={-sign * 0.267}
          >
            <Block p={[0, 0, 0]} d={[6.98, 0.26, 0.98]} c="#ecd4a9" />
            <Block p={[0, 0.16, 0]} d={[7.03, 0.072, 1.06]} c={gold} />
          </group>
          {[3.02, 5.87].map((x) => (
            <group key={x} position={[x * sign, 0, 6.75]}>
              <mesh position-y={3.13}>
                <cylinderGeometry args={[0.29, 0.39, 5.56, 20]} />
                <meshStandardMaterial color="#f2dec2" flatShading />
              </mesh>
              {[0.17, 0.44, 5.8, 6].map((y, i) => (
                <Block
                  key={y}
                  p={[0, y, 0]}
                  d={[
                    i === 1 || i === 2 ? 0.91 : 1.12,
                    i === 0 ? 0.34 : 0.19,
                    1.07,
                  ]}
                  c={i === 1 || i === 2 ? gold : "#e8d2b4"}
                />
              ))}
            </group>
          ))}
        </group>
      ))}
      <mesh position={[0, 7.32, 6.73]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([-6.49, 0, 0, 6.49, 0, 0, 0, 1.77, 0]), 3]}
          />
        </bufferGeometry>
        <meshStandardMaterial color="#143445" side={T.DoubleSide} />
      </mesh>
      <Halo p={[0, 8, 6.8]} r={0.49} t={0.038} c={gold} />
      <Label p={[0, 8, 6.83]} size={0.45} color={gold}>
        M
      </Label>
    </>
  );
}

export function Gallery() {
  return (
    <>
      <Portico />
      {[-1, 1].map((i) => (
        <group key={i}>
          <Block
            p={[i * 6.15, 3.24, 3.55]}
            d={[0.26, 6.42, 5.86]}
            c="#1b3a43"
          />
          <Block p={[i * 6.15, 3.24, 6.51]} d={[0.4, 6.48, 0.4]} c={gold} />
          <Block p={[i * 5.52, 6.54, 3.2]} d={[1.59, 0.16, 6.9]} c="#50304a" />
        </group>
      ))}
      {/* Barrel-vaulted skylight. Light passes through the glass panels. */}
      {[-0.34, 1.4, 3.15, 4.9, 6.68].map((z) => (
        <group key={z} position={[0, 6.47, z]} scale-y={0.435}>
          <mesh>
            <torusGeometry args={[6.18, 0.095, 8, 56, Math.PI]} />
            <meshStandardMaterial color="#cb995f" />
          </mesh>
          <mesh position-z={0.03}>
            <torusGeometry args={[6.02, 0.03, 6, 56, Math.PI]} />
            <meshBasicMaterial color="#ffdfaa" />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((i) => (
        <group key={i}>
          {[0, 3].map((n) => (
            <group key={n} position={[i * 6.02, 0, 1.03 + n * 1.86]}>
              <mesh position-y={3.25}>
                <cylinderGeometry args={[0.17, 0.24, 6.39, 12]} />
                <meshStandardMaterial color="#edd3ae" flatShading />
              </mesh>
              {[0.23, 0.48, 5.94, 6.24].map((y) => (
                <Block
                  key={y}
                  p={[0, y, 0]}
                  d={[0.62, 0.2, 0.62]}
                  c={y === 0.48 || y === 5.94 ? gold : "#ffe6be"}
                />
              ))}
            </group>
          ))}
          <group position={[i * 4.32, 0, 6.19]}>
            <Block p={[0, 0.13, 0]} d={[1.5, 0.26, 1.5]} c="#d1b68f" />
            <Block p={[0, 0.88, 0]} d={[1.07, 1.38, 1.07]} c="#153441" />
            <Block p={[0, 1.61, 0]} d={[1.27, 0.12, 1.27]} c={gold} />
            <mesh position-y={2.52} rotation={[0.4, i * 0.6, 0]}>
              <torusKnotGeometry
                args={[0.49, 0.125, 80, 10, 2, i < 0 ? 3 : 5]}
              />
              <meshStandardMaterial
                color={i < 0 ? gold : ice}
                metalness={0.55}
                roughness={0.24}
              />
            </mesh>
          </group>
          {[0.35, 0.8, 1.23].map((t) => (
            <Block
              key={t}
              p={[i * 6.18 * Math.cos(t), 6.47 + 2.69 * Math.sin(t), 3.17]}
              d={[0.08, 0.08, 7.1]}
              c="#a48057"
            />
          ))}
        </group>
      ))}
      <Block p={[0, 6.65, 6.72]} d={[12.78, 0.7, 0.33]} c="#17404c" />
      <Label p={[0, 6.65, 6.91]} size={0.4} color={gold}>
        {COPY.museum}
      </Label>
      <group position={[0, 3.25, -0.61]} rotation-y={Math.PI}>
        <Label p={[0, 0, 0]} size={0.4} color={gold}>
          {COPY.museum}
        </Label>
      </group>
      <group rotation-x={Math.PI / 2} position={[0, 6.14, 3.45]}>
        <Halo p={[0, 0, 0]} r={1.37} c={gold} />
        <Halo p={[0, 0, 0.21]} r={0.96} c={ice} />
      </group>
    </>
  );
}
export function Cinema({ live }: { live: boolean }) {
  return (
    <>
      {[-1, 1].map((i) => (
        <group key={i}>
          <mesh position={[i * 6.89, 4.52, 3.35]}>
            <boxGeometry args={[0.08, 8.9, 6.78]} />
            <meshStandardMaterial
              color="#65aadc"
              transparent
              opacity={0.21}
              depthWrite={false}
            />
          </mesh>
          <Block p={[i * 6.84, 0.76, 3.4]} d={[0.17, 1.1, 6.72]} c="#243c5f" />
        </group>
      ))}
      <Block p={[0, 8.53, 6.63]} d={[13.99, 0.19, 0.28]} />
      <group position={[0, 8, 6.63]}>
        <Block p={[0, 0, 0]} d={[1.32, 0.61, 1.1]} c="#38465d" />
        <Block p={[0, 0.38, 0]} d={[0.3, 0.33, 0.4]} />
        <mesh rotation-x={Math.PI / 2} position-z={-0.64}>
          <cylinderGeometry args={[0.21, 0.28, 0.38, 24]} />
          <meshStandardMaterial color="#18243c" />
        </mesh>
        <mesh position-z={-0.85}>
          <circleGeometry args={[0.2, 24]} />
          <meshBasicMaterial
            side={T.DoubleSide}
            color={live ? "#e7fff9" : "#3d465d"}
          />
        </mesh>
        {live && (
          <mesh>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[beamVertices, 3]}
              />
            </bufferGeometry>
            <meshBasicMaterial
              transparent
              opacity={0.052}
              color="#d7efff"
              side={T.DoubleSide}
              blending={T.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>
    </>
  );
}
export function Gardens() {
  const meshes = useMemo(() => {
    const SCALE = 0.5;

    const leaf = new T.InstancedMesh(
      new T.OctahedronGeometry(1),
      new T.MeshStandardMaterial({ flatShading: true }),
      800,
    );

    const pots = new T.InstancedMesh(
      new T.CylinderGeometry(0.47, 0.32, 0.68, 9),
      new T.MeshStandardMaterial({ color: "#935e4c" }),
      50,
    );

    const light = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.092, 0),
      new T.MeshBasicMaterial({ color: "#fff4b8" }),
      100,
    );

    leaf.count = pots.count = light.count = 0;
    const t = new T.Object3D();

    for (const [id, s] of Object.entries(sites)) {
      if (id === "contact") continue;

      const edge =
        id === "projects"
          ? 7.66
          : id === "certificates"
            ? 6.88
            : id === "skillTree"
              ? 3.9
              : 4.68;

      for (const sign of [-1, 1]) {
        for (const z of [0, 1.21, 2.45]) {
          const x = sign * (edge + 0.21 * Math.sin(z * 3));
          const f = s.facing;

          const base = new T.Vector3(
            s.position[0] / metres(1) + x * Math.cos(f) + z * Math.sin(f),
            s.position[1] / metres(1),
            s.position[2] / metres(1) + z * Math.cos(f) - x * Math.sin(f),
          );

          // Scale pot
          pots.setMatrixAt(
            pots.count++,
            new T.Matrix4()
              .makeScale(SCALE, SCALE, SCALE)
              .setPosition(base.x, base.y + 0.34 * SCALE, base.z),
          );

          // Scale leaves and their offsets
          for (let j = 0; j < 11; j++) {
            const a = j * 2.4 + z;
            const h = (1.36 - 0.065 * j) * (0.95 + 0.33 * Math.cos(z * 3));

            t.position
              .copy(base)
              .add(
                new T.Vector3(
                  0.26 * Math.sin(a),
                  0.63 + h * 0.47,
                  0.26 * Math.cos(a),
                ).multiplyScalar(SCALE),
              );

            t.rotation.set(0.23 + j * 0.085, a, 0, "YXZ");
            t.scale.set(0.145, h * 0.68, 0.078).multiplyScalar(SCALE);
            t.updateMatrix();

            leaf.setColorAt(
              leaf.count,
              new T.Color(
                ["#189c84", "#63c883", "#327e65", "#accd64", "#55929c"][j % 5],
              ),
            );

            leaf.setMatrixAt(leaf.count++, t.matrix);
          }

          // Scale top light
          light.setMatrixAt(
            light.count++,
            new T.Matrix4()
              .makeScale(SCALE, SCALE, SCALE)
              .setPosition(base.x, base.y + 1.72 * SCALE, base.z),
          );
        }
      }
    }

    return [leaf, pots, light];
  }, []);

  return (
    <group scale={metres(1)}>
      {meshes.map((m) => (
        <primitive key={m.uuid} object={m} />
      ))}
    </group>
  );
}
