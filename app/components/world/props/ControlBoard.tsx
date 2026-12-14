"use client";
import {inputState} from "../../controls/inputState";
import { COPY } from "../../../constants/portfolio.constants";

import { useRef } from "react";
import type { Group } from "three";
import {
  BOARD_POSITION,
  BOARD_FACING,
  BOARD_SCALE,
  metres,
} from "@/app/constants/world.constants";
import { describeKey } from "@/app/constants/controls.constants";
import { useSettings } from "../../settings/settings";
import { useSession } from "../../contexts/SessionContext";
import { useIsTouch } from "../../hooks/useIsTouch";
import { useInteractable } from "../useInteractable";
import { Label, Picture, Block, Halo, ice, gold } from "./Exhibit";
export default function ControlBoard() {
  const ref = useRef<Group>(null),
    { setOverlay } = useSession(),
    touch = useIsTouch(),
    { bindings } = useSettings();
  const open = () => setOverlay("guide");
  useInteractable({
    ref,
    id: "controlBoard",
    label: COPY.uiQuickStart,
    verb: COPY.uiOpen,
    radius: metres(4),
    onEngage: () => {
      open();
      return false;
    },
  });
  return (
    <group ref={ref} position={BOARD_POSITION} rotation-y={BOARD_FACING}>
      <group
        scale={metres(BOARD_SCALE)}
        onClick={(e) => {
          e.stopPropagation(); if(inputState.dragged)return;
          open();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <Block p={[0,.18,0]} d={[1.65,.36,1.3]} c="#163548"/>
        <Block p={[0,1.22,0]} d={[.58,1.92,.52]} c="#19324b"/>
        <Block p={[0,1.24,.27]} d={[.09,1.65,.03]} c={ice}/>
        {[.45,2.08].map(y=><Block key={y} p={[0,y,0]} d={[.88,.18,.75]} c={gold}/>)}
        <group position={[0,1.7,0]} rotation-x={.14}>
        <Block p={[0,2.83,-.18]} d={[4.14,4.96,.20]} c="#ffb440"/>
        <Block p={[0,2.83,-.055]} d={[3.94,4.76,.045]} c="#102935"/>
        <group rotation-y={Math.PI} position={[0,2.83,-.32]}>
          <Label p={[0,0,0]} size={.36}>{COPY.roadside}</Label>
        </group>
        <Label p={[0,4.59,.07]} size={.398} color={gold}>{COPY.roadside}</Label>
        <Label p={[0,4.06,.07]} size={.25}>{COPY.uiQuickStart}</Label>
        <group position={[2.32,3.34,.14]} rotation-z={-.16}>
          <Picture url="/emotes/wave.png" w={2.35} h={3.48} p={[0,0,.02]}/>
          <mesh position={[.18,1.61,0]}><circleGeometry args={[.7,32]}/><meshBasicMaterial color="#194759"/></mesh>
          <Halo p={[.18,1.61,.01]} r={.69} c={gold}/>
          <Label p={[.18,1.61,.04]} size={.85}>{"?"}</Label>
        </group>
        {[
          ["walk", COPY.uiMove2, touch ? COPY.uiStick : COPY.uiWasd],
          [
            "jump",
            COPY.uiJump,
            touch ? COPY.uiTap : describeKey(bindings.jump[0]),
          ],
          [
            "wave",
            COPY.uiEmote,
            touch ? COPY.uiWheel : describeKey(bindings.emote[0]),
          ],
          [
            "agree",
            COPY.uiUse,
            touch ? COPY.uiTap : describeKey(bindings.interact[0]),
          ],
        ].map(([icon, label, key], i) => (
          <group
            key={label}
            position={[i % 2 ? 0.12 : -0.12, 3.25 - i * 0.73, 0]}
            rotation-z={i % 2 ? 0.034 : -0.034}
          >
            <Block
              p={[0, 0, 0]}
              d={[3.25, 0.66, 0.16]}
              c={i % 2 ? "#154953" : "#1e324e"}
            />
            <Picture
              url={"/emotes/" + icon + ".png"}
              w={0.57}
              h={0.57}
              p={[-1.24, 0, 0.097]}
              round
            />
            <Label p={[-0.43, 0, 0.1]} size={0.23}>
              {label}
            </Label>
            <Label p={[0.87, 0, 0.1]} size={0.21} color={ice}>
              {key}
            </Label>
          </group>
        ))}
        <Label p={[0, 0.59, 0.16]} size={0.22} color={gold}>
          {COPY.uiOpenQuickStart}
        </Label>
        </group>
      </group>
    </group>
  );
}
