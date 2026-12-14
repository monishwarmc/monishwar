import * as THREE from "three";

export const createIdle = (model?: THREE.Object3D) => {
  const duration = 12;

  const getBone = (name: string) => {
    let bone: THREE.Bone | undefined;

    model?.traverse((object) => {
      if (object.name === name && (object as THREE.Bone).isBone) {
        bone = object as THREE.Bone;
      }
    });

    return bone;
  };

  const createRotationTrack = (
    boneName: string,
    axis: THREE.Vector3,
    amplitude: number,
    times: number[],
    phase = 0,
  ) => {
    const bone = getBone(boneName);

    // Preserve the original bone rotation.
    const original = bone?.quaternion.clone() ?? new THREE.Quaternion();

    const values: number[] = [];

    for (let i = 0; i < times.length; i++) {
      const angle =
        Math.sin((times[i] / duration) * Math.PI * 2 + phase) * amplitude;

      const offset = new THREE.Quaternion().setFromAxisAngle(axis, angle);

      const rotation = original.clone().multiply(offset);

      values.push(rotation.x, rotation.y, rotation.z, rotation.w);
    }

    // Ensure the ending rotation matches the starting rotation.
    values.splice(values.length - 4, 4, ...values.slice(0, 4));

    return new THREE.QuaternionKeyframeTrack(
      `${boneName}.quaternion`,
      times,
      values,
    );
  };

  const times = Array.from({ length: 49 }, (_, i) => (duration * i) / 48);

  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);
  const Z = new THREE.Vector3(0, 0, 1);

  const tracks = [
    // Breathing: gentle expansion of the chest.
    createRotationTrack("Spine2", X, THREE.MathUtils.degToRad(0.8), times),

    createRotationTrack(
      "Spine1",
      X,
      THREE.MathUtils.degToRad(0.35),
      times,
      Math.PI,
    ),

    // Subtle body sway.
    createRotationTrack("Hips", Z, THREE.MathUtils.degToRad(0.2), times),

    createRotationTrack(
      "Spine",
      Z,
      THREE.MathUtils.degToRad(0.35),
      times,
      Math.PI / 4,
    ),

    // Neck and head movement.
    createRotationTrack(
      "Neck",
      Y,
      THREE.MathUtils.degToRad(0.45),
      times,
      Math.PI / 3,
    ),

    createRotationTrack(
      "Head",
      Y,
      THREE.MathUtils.degToRad(0.65),
      times,
      Math.PI / 2,
    ),

    createRotationTrack(
      "Head",
      Z,
      THREE.MathUtils.degToRad(0.3),
      times,
      Math.PI,
    ),

    // Small shoulder movements.
    createRotationTrack(
      "LeftShoulder",
      X,
      THREE.MathUtils.degToRad(0.4),
      times,
      Math.PI / 2,
    ),

    createRotationTrack(
      "RightShoulder",
      X,
      THREE.MathUtils.degToRad(0.4),
      times,
      -Math.PI / 2,
    ),
  ];

  return new THREE.AnimationClip("Idle", duration, tracks);
};
