"use client";
import { Gardens } from "../world/props/Pavilion";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Monishwar } from "../models/Monishwar";
import { Spaceship } from "../models/Spaceship";
import { Fountain } from "../models/Fountain";
import { useSession } from "../contexts/SessionContext";
import GrassField from "../world/GrassField";
import InteractionWatcher from "../world/InteractionWatcher";
import { ContactTower } from "../world/props/AboutHologram";
import AboutHologram from "../world/props/AboutHologram";
import CertificateScreen from "../world/props/CertificateScreen";
import ConventionStage from "../world/props/ConventionStage";
import ControlBoard from "../world/props/ControlBoard";
import TimePortal from "../world/props/TimePortal";
import SkillTree from "../world/props/SkillTree";
import SofaSpot from "../world/props/SofaSpot";

const World = () => {
  // Owned here rather than shared through context: nothing outside this
  // component needs the drifting group.
  const worldRef = useRef<THREE.Group>(null);
  const { spaceshipRef, exploring } = useSession();

  // Physics colliders stay in the world group's local space. Remove the idle
  // showcase drift before the first controllable frame so the rendered floor
  // and collision floor cannot slide past each other underfoot.
  useLayoutEffect(() => {
    if (!exploring || !worldRef.current) return;

    worldRef.current.position.set(0, 0, 0);
    worldRef.current.rotation.set(0, 0, 0);
  }, [exploring]);

  useFrame((state, delta) => {
    const world = worldRef.current;
    if (!world) return;

    if (exploring) {
      // Physics is authored at the group's origin, so the controllable world
      // remains exactly aligned with its static colliders.
      world.position.set(0, 0, 0);
      world.rotation.set(0, 0, 0);
    } else {
      const elapsedTime = state.clock.getElapsedTime();

      world.position.y = Math.sin(elapsedTime * 1.9) * 0.06;
      world.rotation.z = Math.sin(elapsedTime * 1.5) * 0.01;
      world.rotation.x = Math.sin(elapsedTime * 1.6) * 0.01;
    }

    const spaceship = spaceshipRef?.current;
    if (!spaceship) return;

    const cone = spaceship.getObjectByName("Cone");
    const solar = spaceship.getObjectByName("solar");

    if (cone instanceof THREE.Mesh && solar instanceof THREE.Mesh) {
      cone.rotation.y += delta;
      solar.rotation.y += delta;
    }
  });

  return (
    <group ref={worldRef}>
      <Spaceship />
      <GrassField />
      <Gardens />
      <hemisphereLight args={["#ffe4d0", "#7494bb", 0.49]} />
      <directionalLight
        position={[-2, 3, -2]}
        color="#ffc5a0"
        intensity={0.64}
      />
      <Fountain />

      {/* Props. Add new ones here — see world/useInteractable.ts. */}
      <ControlBoard />
      <SofaSpot />

      {/* The five exhibits, clockwise from the spawn. Where each one stands
          is in STATIONS in world.constants — check `pnpm layout` if you move
          one. */}
      <AboutHologram />
      <ContactTower />
      <ConventionStage />
      <CertificateScreen />
      <SkillTree />
      <TimePortal />

      <Monishwar />
      <InteractionWatcher />
    </group>
  );
};

export default World;
