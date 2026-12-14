"use client";

import { useRef } from "react";
import * as THREE from "three";
import { SOFA_FACING, SOFA_POSITION } from "@/app/constants/world.constants";
import { Sofa } from "../../models/Sofa";

/**
 * The project station's viewing seat. Pressing E at the project stage moves
 * the avatar here and begins the sitting clip; the stage owns that interaction
 * so seating and the live preview enter focus together.
 *
 * The sofa is sized in `world.constants` against the sitting clip itself, so
 * the cushion arrives at the height the animation expects. All that is left
 * here is to stand the avatar in the right spot: the clip slides the hips
 * backwards as it sits, so the root has to start that far in *front* of the
 * cushion for the hips to land on it.
 *
 * Where it stands, and the collider that makes it solid, are both in
 * `world.constants` and `physics/WorldColliders` respectively.
 */

const SofaSpot = () => {
  const group = useRef<THREE.Group>(null);

  return (
    <group position={SOFA_POSITION} rotation={[0, SOFA_FACING, 0]} ref={group}>
      <Sofa />
    </group>
  );
};

export default SofaSpot;
