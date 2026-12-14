"use client";

import { RefObject, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Interactable, registerInteractable } from "./interactables";

/**
 * Register a prop as something the avatar can walk up to and use.
 *
 * Give it the group you rendered, say how close counts and what the prompt
 * should read, and the prompt, the proximity test and the key binding all come
 * for free.
 *
 * Being *solid* is a separate matter and is not handled here: colliders are
 * declared in `physics/WorldColliders`, because they cannot be mounted under
 * the world group that drifts. A prop therefore registers its interaction
 * here and its collider there.
 */
export const useInteractable = ({
  ref,
  id,
  label,
  verb,
  radius,
  cameraFocus,
  onEngage,
  onRelease,
}: {
  ref: RefObject<THREE.Object3D | null>;
  id: string;
  label: string;
  verb: string;
  radius: number;
  cameraFocus?: Interactable["cameraFocus"];
  onEngage?: Interactable["onEngage"];
  onRelease?: Interactable["onRelease"];
}) => {
  const focusX = cameraFocus?.offset[0];
  const focusY = cameraFocus?.offset[1];
  const focusZ = cameraFocus?.offset[2];
  const focusDistance = cameraFocus?.distance;
  const focusPitch = cameraFocus?.pitch;
  const focusFrameWidth = cameraFocus?.frameSize?.[0];
  const focusFrameHeight = cameraFocus?.frameSize?.[1];
  const stableCameraFocus = useMemo(() => {
    if (
      focusX === undefined ||
      focusY === undefined ||
      focusZ === undefined ||
      focusDistance === undefined
    ) {
      return undefined;
    }

    return {
      offset: [focusX, focusY, focusZ] as const,
      distance: focusDistance,
      pitch: focusPitch,
      frameSize:
        focusFrameWidth !== undefined && focusFrameHeight !== undefined
          ? ([focusFrameWidth, focusFrameHeight] as const)
          : undefined,
    };
  }, [
    focusX,
    focusY,
    focusZ,
    focusDistance,
    focusPitch,
    focusFrameWidth,
    focusFrameHeight,
  ]);

  useEffect(() => {
    const object = ref.current;
    if (!object) return;

    const unregister = registerInteractable({
      id,
      object,
      radius,
      cameraFocus: stableCameraFocus,
      label,
      verb,
      onEngage,
      onRelease,
    });

    return unregister;
  }, [ref, id, label, verb, radius, stableCameraFocus, onEngage, onRelease]);
};
