"use client";

import { voice } from "../audio/voice";
import { visit, sites } from "../world/visit";
import { metres } from "@/app/constants/world.constants";
import { useSession } from "../contexts/SessionContext";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  FOLLOW_CAMERA,
  MOVEMENT,
  SPAWN,
} from "@/app/constants/controls.constants";
import {
  addLook,
  addZoom,
  consumeLook,
  consumeZoom,
  inputState,
} from "../controls/inputState";
import { publishHeading } from "../controls/heading";
import { useMonishwar } from "../contexts/MonishwarContext";
import { useSettings } from "../settings/settings";
import { useCameraClearance } from "../physics/useCameraClearance";
import { getInteractable, getInteractionState } from "../world/interactables";

/** Per-frame scratch space — see the note in CharacterController. */
const scratch = {
  character: new THREE.Vector3(),
  target: new THREE.Vector3(),
  smoothTarget: new THREE.Vector3(),
  desired: new THREE.Vector3(),
  toCamera: new THREE.Vector3(),
  focusLocal: new THREE.Vector3(),
  focusTarget: new THREE.Vector3(),
  towardVisitor: new THREE.Vector3(),
};

/** Movement past this many pixels counts as a drag, not a tap. */
const DRAG_THRESHOLD = 8;

/** DOM surfaces that own their own clicks, scrolling, or gestures. */
const CAMERA_EXCLUDED_SURFACES =
  "button, a, input, select, textarea, [role=button], [data-scrollable], [data-scrolls], [data-project-screen], .stage-screen, .ui-panel, iframe";

/** Frame-rate independent exponential smoothing. */
const damp = (lambda: number, delta: number) => 1 - Math.exp(-lambda * delta);

/** Keep each exhibit's full composition inside the camera on portrait screens. */
const focusDistanceForViewport = (
  focus: NonNullable<ReturnType<typeof getInteractable>>["cameraFocus"],
  aspect: number,
  fieldOfView: number,
) => {
  if (!focus?.frameSize) return focus?.distance ?? 0;

  const halfVerticalFov = Math.tan(THREE.MathUtils.degToRad(fieldOfView) / 2);
  const halfHorizontalFov = halfVerticalFov * Math.max(aspect, 0.1);
  const [width, height] = focus.frameSize;
  const fitDistance = Math.max(
    width / (2 * halfHorizontalFov),
    height / (2 * halfVerticalFov),
  );

  return Math.max(focus.distance, fitDistance * 1.12);
};

/**
 * The over-the-shoulder camera.
 *
 * Three jobs, in this order every frame:
 *
 *   1. turn   — yaw and pitch from whatever dragged, mouse or finger
 *   2. place  — sit behind the avatar, or circle an engaged exhibit
 *   3. look   — aim at the avatar or the exhibit's reading point
 *
 * All look input is handled right here on the canvas. An earlier version used
 * a full-screen DOM layer for touch; it worked for looking but sat on top of
 * the canvas and swallowed every tap, so nothing in the 3D scene could be
 * clicked on a phone.
 */
const FollowCamera = () => {
  const { overlay } = useSession();
  const { ref } = useMonishwar();
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const settings = useSettings();
  const clearance = useCameraClearance();

  const orbit=useRef({id:"",turn:0,tilt:0,scale:1});
  useEffect(()=>{
    const reset=()=>{orbit.current.id=""};
    const seat=()=>{Object.assign(orbit.current,{turn:1.09,tilt:.15,scale:2.4})};
    window.addEventListener("island-reset",reset);
    window.addEventListener("island-seat",seat);
    return ()=>{window.removeEventListener("island-reset",reset);window.removeEventListener("island-seat",seat)};
  },[]);
  const yaw = useRef(0);
  const pitch = useRef(0.3);
  useEffect(
    () => () => {
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.zoom = 1;
        camera.clearViewOffset();
        camera.updateProjectionMatrix();
      }
    },
    [camera],
  );
  const distance = useRef<number>(settings.cameraDistance);
  const placed = useRef(false);
  const focused = useRef<string | null>(null);
  const previousAspect = useRef(0);
  const previousFov = useRef(0);
  const focusMaxDistance = useRef(FOLLOW_CAMERA.maxDistance);

  // Seat the camera behind the spawn heading. Reading it from the avatar
  // instead would depend on whether the controller's placement effect has run
  // yet, and when it had not, "forward" came out backwards.
  useEffect(() => {
    yaw.current = SPAWN.yaw + Math.PI + MOVEMENT.modelFacingOffset;
    placed.current = false;
  }, [ref]);

  useEffect(() => {
    distance.current = settings.cameraDistance;
  }, [settings.cameraDistance]);

  /* ------------------------------------------------------ pointer input */

  useEffect(() => {
    // Pointers currently down, so a two-finger pinch can be told from a drag.
    const active = new Map<number, { x: number; y: number }>();
    let pinch: number | null = null;
    let travelled = 0;

    const onPointerDown = (event: PointerEvent) => {
      active.set(event.pointerId, { x: event.clientX, y: event.clientY });
      pinch = null;
      travelled = 0;
      inputState.dragged = false;

      if (getInteractionState().engaged==="projects" && event.target instanceof HTMLCanvasElement &&
          event.target.hasPointerCapture(event.pointerId)===false) {
        event.target.setPointerCapture(event.pointerId);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const previous = active.get(event.pointerId);
      if (!previous) return;

      // A captured drag began outside the iframe. A gesture starting in the
      // iframe stays there and never enters the active map.
      const surface = document.elementFromPoint(event.clientX, event.clientY);
      if (surface?.closest(CAMERA_EXCLUDED_SURFACES) && getInteractionState().engaged!=="projects") {
        active.delete(event.pointerId);
        if (active.size < 2) pinch = null;
        return;
      }

      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;

      previous.x = event.clientX;
      previous.y = event.clientY;

      travelled += Math.hypot(dx, dy);
      if (travelled > DRAG_THRESHOLD) inputState.dragged = true;

      if (active.size >= 2) {
        const [a, b] = Array.from(active.values());
        const spread = Math.hypot(a.x - b.x, a.y - b.y);

        if (pinch !== null) addZoom((pinch - spread) * 0.0015);
        pinch = spread;
        return;
      }

      // A finger covers more screen than a mouse for the same intent.
      const gain =
        event.pointerType === "touch" ? FOLLOW_CAMERA.touchLookGain : 1;

      addLook(dx * gain, dy * gain);
    };

    const onPointerUp = (event: PointerEvent) => {
      active.delete(event.pointerId);
      if (active.size < 2) pinch = null;
    };

    const onWheel = (event: WheelEvent) => {
      // Scroll belongs to the surface under the pointer. In particular, the
      // embedded project runs in its own browsing context; zooming the camera
      // while someone reads that page makes the preview feel broken.
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(CAMERA_EXCLUDED_SURFACES)
      ) {
        return;
      }

      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 600 : 1;
      addZoom(event.deltaY * unit * 0.0006);
    };

    // The world and Drei's HTML screens share the viewport. Listen at the
    // window so a drag can orbit over either one, then leave controls and
    // scrollable surfaces to their own pointer handlers.
    const onWindowDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;

      if (target?.closest(CAMERA_EXCLUDED_SURFACES)) {
        return;
      }

      onPointerDown(event);
    };

    window.addEventListener("pointerdown", onWindowDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("lostpointercapture", onPointerUp);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.removeEventListener("pointerdown", onWindowDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("lostpointercapture", onPointerUp);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  /* -------------------------------------------------------- frame loop */

  useFrame(({camera}, rawDelta) => {
    const character = ref.current;
    if (!character) return;

    const delta = Math.min(rawDelta, 0.1);
    const smoothing = settings.cameraSmoothing;
    const aspect = size.width / Math.max(size.height, 1);
    const fieldOfView =
      camera instanceof THREE.PerspectiveCamera
        ? camera.fov
        : FOLLOW_CAMERA.fieldOfView;
    const viewportChanged =
      Math.abs(aspect - previousAspect.current) > 0.01 ||
      Math.abs(fieldOfView - previousFov.current) > 0.1;

    character.getWorldPosition(scratch.character);

    const nextFocus = getInteractionState().engaged;
    const inspection =
      nextFocus && Object.hasOwn(sites, nextFocus)
        ? (nextFocus as keyof typeof sites)
        : null;
    const guided = visit();
    const showing =
      inspection ||
      (overlay === "talk" && !voice.portrait && guided.phase === "here" ? guided.site : null);
    if (showing && camera instanceof THREE.PerspectiveCamera) {
      const site = sites[showing];
      const [w, h, z] = {
        fountain: [4.4, 3.2, 0],
        projects: [17, 11, 0],
        certificates: [16, 10, 3],
        about: [9.4, 6.6, 0],
        contact: [10, 10, 0],
        skillTree: [16, 13, 0],
        portal: [9, 7, 0],
        experience: [9, 7, 0],
      }[showing];
      const side = inspection ? size.width >= 720 : aspect >= 1;
      const right = side ? Math.min(0.38, 395 / size.width) : 0;
      const bottom = side ? 0 : 0.41;
      const baseRadius = showing === "fountain" ? 4.4 : showing === "projects" ? 17 : showing === "skillTree" ? 16 : showing === "certificates" ? 15 : 11;
      const span =
        Math.max(h / (1 - bottom), w / (aspect * (1 - right))) * 1.09;
      const o=orbit.current;
      const id=(inspection?"E":"tour")+showing;
      if(o.id!==id) Object.assign(o,{id,turn:showing==="projects" ? .15 : 0,tilt:showing==="projects" ? .16 : .09,scale:inspection ? (showing==="projects" || showing==="certificates" ? .76 : .84) : .9});
      const drag=consumeLook(),zoom=consumeZoom();
      const gain=FOLLOW_CAMERA.lookSensitivity*settings.lookSensitivity;
      o.turn-=drag.x*gain*(settings.invertLookX?-1:1);
      o.tilt=THREE.MathUtils.clamp(o.tilt+drag.y*gain*(settings.invertLookY?-1:1),-1.45,1.52);
      o.scale=THREE.MathUtils.clamp(o.scale*Math.exp(-zoom*2),.32,5);
      // Dolly around the exhibit. Limit travel near the model, then use optical zoom.
      // Ease the dolly at wide angles so nearby stations stay behind the camera.
      const travelScale = o.scale < .8 ? .8 + (o.scale - .8) * .35 : o.scale;
      const depth = baseRadius / Math.min(.9*travelScale,1.65);
      o.tilt = Math.max(o.tilt, Math.asin(Math.max(-1,(.26-h*.46)/depth)));
      const yaw0 = site.facing+o.turn;
      scratch.toCamera.set(Math.sin(site.facing), 0, Math.cos(site.facing));
      scratch.towardVisitor.set(Math.cos(yaw0), 0, -Math.sin(yaw0));
      scratch.target
        .set(...site.position)
        .addScaledVector(scratch.toCamera, metres(z));
      scratch.target.y += metres(h * 0.46);
      // A close side view pivots toward the seated presenter as the screen turns edge-on.
      if(showing==="projects"){
        const weight=THREE.MathUtils.smoothstep(o.scale,1.1,2.35)*THREE.MathUtils.smoothstep(Math.abs(Math.sin(o.turn)),.25,.82);
        scratch.target.addScaledVector(scratch.toCamera,metres(2.38*weight));
        scratch.target.y-=metres(3.7*weight);
      }
      if(character.parent) character.parent.localToWorld(scratch.target);
      scratch.toCamera.setFromSphericalCoords(1, Math.PI/2-o.tilt,yaw0);
      scratch.desired
        .copy(scratch.target)
        .addScaledVector(scratch.toCamera, metres(depth));
      scratch.desired.y = Math.max(scratch.desired.y,site.position[1]+metres(.24));
      camera.position.copy(scratch.desired);
      camera.lookAt(scratch.target);
      // Visible height at the pivot is 2 * radius * tan(fov/2) / zoom.
      // Multiplying by the tangent here keeps the fit stable at every saved FOV.
      camera.zoom = (2 * depth * Math.tan(THREE.MathUtils.degToRad(fieldOfView / 2))
        * o.scale) / span;
      camera.setViewOffset(
        size.width,
        size.height,
        (size.width * right) / 2,
        (size.height * bottom) / 2,
        size.width,
        size.height,
      );
      publishHeading(yaw0+Math.PI);
      placed.current = false;
      return;
    }
    if (guided.phase === "walking" && guided.site === "certificates" && overlay === "none") {
      yaw.current = sites.certificates.facing;
      pitch.current = .16;
      distance.current = metres(3.35);
    }
    orbit.current.id="";
    if (camera instanceof THREE.PerspectiveCamera && camera.view?.enabled) {
      camera.zoom = 1;
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }

    const item = nextFocus ? getInteractable(nextFocus) : null;

    if (nextFocus !== focused.current) {
      focused.current = nextFocus;

      if (item?.cameraFocus) {
        scratch.focusTarget.copy(
          item.object.localToWorld(
            scratch.focusLocal.set(...item.cameraFocus.offset),
          ),
        );
        scratch.towardVisitor.copy(scratch.character).sub(scratch.focusTarget);
        yaw.current = Math.atan2(
          scratch.towardVisitor.x,
          scratch.towardVisitor.z,
        );
        pitch.current = item.cameraFocus.pitch ?? 0.24;
        distance.current = focusDistanceForViewport(
          item.cameraFocus,
          aspect,
          fieldOfView,
        );
        focusMaxDistance.current = Math.max(
          FOLLOW_CAMERA.maxDistance,
          distance.current * 1.5,
        );
      } else if (!nextFocus) {
        // Preserve the orbit angle as the camera eases back behind the avatar.
        scratch.target
          .copy(scratch.character)
          .setY(
            scratch.character.y + MOVEMENT.feetOffset + settings.cameraHeight,
          );
        scratch.toCamera.copy(camera.position).sub(scratch.target);
        yaw.current = Math.atan2(scratch.toCamera.x, scratch.toCamera.z);
        distance.current = settings.cameraDistance;
        focusMaxDistance.current = FOLLOW_CAMERA.maxDistance;
      }
    } else if (nextFocus && viewportChanged && item?.cameraFocus) {
      // Refit on a device rotation or FOV change. The user's zoom still works
      // between resize events; this only protects the new viewport.
      distance.current = focusDistanceForViewport(
        item.cameraFocus,
        aspect,
        fieldOfView,
      );
      focusMaxDistance.current = Math.max(
        FOLLOW_CAMERA.maxDistance,
        distance.current * 1.5,
      );
    }

    previousAspect.current = aspect;
    previousFov.current = fieldOfView;

    /* 1. Turn ----------------------------------------------------------- */

    const look = consumeLook();
    const sensitivity =
      FOLLOW_CAMERA.lookSensitivity * settings.lookSensitivity;

    // Orbit the way OrbitControls and drei's CameraControls do, so explore
    // mode does not reverse the drag direction the idle view taught: both
    // subtract the horizontal delta from the azimuth.
    yaw.current -= look.x * sensitivity * (settings.invertLookX ? -1 : 1);

    pitch.current = THREE.MathUtils.clamp(
      pitch.current + look.y * sensitivity * (settings.invertLookY ? -1 : 1),
      FOLLOW_CAMERA.minPitch,
      FOLLOW_CAMERA.maxPitch,
    );

    distance.current = THREE.MathUtils.clamp(
      distance.current + consumeZoom(),
      FOLLOW_CAMERA.minDistance,
      focused.current ? focusMaxDistance.current : FOLLOW_CAMERA.maxDistance,
    );

    /* 2. Place ----------------------------------------------------------- */

    const focusedItem = focused.current
      ? getInteractable(focused.current)
      : null;

    if (focusedItem?.cameraFocus) {
      scratch.target.copy(
        focusedItem.object.localToWorld(
          scratch.focusLocal.set(...focusedItem.cameraFocus.offset),
        ),
      );
    } else {
      scratch.target
        .copy(scratch.character)
        .setY(
          scratch.character.y + MOVEMENT.feetOffset + settings.cameraHeight,
        );

      // Craning upwards should show the ship, not the back of the avatar's
      // head, so the aim point rises as the lens drops below the shoulders.
      const craning = Math.max(0, -pitch.current);
      scratch.target.y += craning * 0.55 * distance.current;
    }

    const horizontal = Math.cos(pitch.current) * distance.current;

    scratch.desired.set(
      scratch.target.x + Math.sin(yaw.current) * horizontal,
      scratch.target.y + Math.sin(pitch.current) * distance.current,
      scratch.target.z + Math.cos(yaw.current) * horizontal,
    );

    // Frame a portrait without changing the visitor’s saved orbit.
    const tour = visit();
    if (overlay === "talk" && !voice.portrait && tour.site && tour.phase === "here") {
      const site = sites[tour.site];
      const [width, height, depth] = {
        fountain: [4.4, 3.2, 0],
        projects: [14.6, 10, -3.55],
        skillTree: [16, 13, 0],
        about: [8.8, 6, 0],
        contact: [7, 9, 0],
        portal: [9, 7, 0],
        experience: [9, 7, 0],
        certificates: [13, 7.5, 0],
      }[tour.site];
      const f = site.facing;
      const tan = Math.tan(THREE.MathUtils.degToRad(fieldOfView / 2));
      const right = aspect >= 1 ? Math.min(0.36, 390 / size.width) : 0;
      const bottom = aspect < 1 ? 0.4 : 0;
      const d = Math.max(
        tour.site === "projects" ? 13.7 : 9.3,
        (Math.max(width / (aspect * (1 - right)), height / (1 - bottom)) /
          (2 * tan)) *
          1.06,
      );
      scratch.target.set(...site.position);
      scratch.toCamera.set(Math.sin(f), 0, Math.cos(f));
      scratch.towardVisitor.set(Math.cos(f), 0, -Math.sin(f));
      scratch.target.addScaledVector(scratch.toCamera, metres(depth));
      scratch.target.y += metres(height * 0.47 - d * tan * bottom);
      scratch.target.addScaledVector(
        scratch.towardVisitor,
        metres(d * tan * aspect * right),
      );
      scratch.desired
        .copy(scratch.target)
        .addScaledVector(scratch.toCamera, metres(d));
      // Keep the speaker in the foreground, with the exhibit over a shoulder.
      scratch.desired.addScaledVector(
        scratch.towardVisitor,
        -metres(d * tan * aspect * right),
      );
      scratch.desired.y =
        site.position[1] + metres(tour.site === "projects" ? 2.1 : 1.88);
      if (aspect < 1) scratch.desired.y += metres(1.7);
    } else if (overlay === "talk" && tour.phase === "walking") {
      character.getWorldDirection(scratch.toCamera);
      scratch.target.copy(scratch.character);
      scratch.target.y += MOVEMENT.feetOffset + metres(1.3);
      scratch.desired
        .copy(scratch.target)
        .addScaledVector(scratch.toCamera, -metres(4.8));
      scratch.desired.y += metres(2.35);
    } else if (overlay === "talk") {
      character.getWorldDirection(scratch.toCamera);
      scratch.target.copy(scratch.character);
      scratch.target.y +=
        MOVEMENT.feetOffset + metres(aspect < 1 ? 1.26 : 1.48);
      scratch.desired
        .copy(scratch.target)
        .addScaledVector(scratch.toCamera, metres(1.42));
      scratch.desired.y += metres(aspect < 1 ? 0.34 : 0.12);
      if (aspect >= 1) {
        scratch.towardVisitor.set(scratch.toCamera.z, 0, -scratch.toCamera.x);
        scratch.target.addScaledVector(scratch.towardVisitor, metres(0.48));
      }
    }

    // Pull in if a wall is in the way.
    //
    // Worth doing before the floor clamp below, because the clamp moves the
    // lens straight up and a lens that has already been pulled in needs less
    // of that. The deck has five large exhibits on it now and the camera used
    // to pull back straight through them.
    const reachable = clearance.clear(scratch.target, scratch.desired);
    const wanted = scratch.target.distanceTo(scratch.desired);

    if (!(overlay === "talk" && tour.phase === "here") && reachable < wanted) {
      scratch.toCamera
        .copy(scratch.desired)
        .sub(scratch.target)
        .normalize()
        .multiplyScalar(reachable);

      scratch.desired.copy(scratch.target).add(scratch.toCamera);
    }

    // Never let the lens dip below the grass the avatar is standing on.
    const floor =
      scratch.character.y + MOVEMENT.feetOffset + FOLLOW_CAMERA.groundClearance;

    if (scratch.desired.y < floor) scratch.desired.y = floor;

    /* 3. Look ------------------------------------------------------------ */

    if (!placed.current) {
      // Snap on the first frame instead of flying in from the orbit rig: the
      // session should open with the avatar already close and framed.
      placed.current = true;
      scratch.smoothTarget.copy(scratch.target);
      camera.position.copy(scratch.desired);
      camera.lookAt(scratch.smoothTarget);
      publishHeading(yaw.current + Math.PI);
      return;
    }

    camera.position.lerp(
      scratch.desired,
      damp(FOLLOW_CAMERA.positionLambda * smoothing, delta),
    );

    scratch.smoothTarget.lerp(
      scratch.target,
      damp(FOLLOW_CAMERA.targetLambda * smoothing, delta),
    );

    camera.lookAt(scratch.smoothTarget);

    // The compass shows where the camera looks, which is yaw + PI.
    publishHeading(yaw.current + Math.PI);
  });

  return null;
};

export default FollowCamera;
