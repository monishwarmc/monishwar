"use client";
import {inputState} from "../../controls/inputState";
import { COPY } from "../../../constants/portfolio.constants";

import { Theater } from "./Theater";
import { useVisit, selectProject } from "../visit";
import { voice } from "../../audio/voice";

import { Html, Text, useTexture } from "@react-three/drei";
import { useSession } from "../../contexts/SessionContext";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { PROJECTS } from "@/app/constants/portfolio.constants";
import {
  metres,
  PROJECTS_STATION,
  STAGE_DECK,
  STAGE_RIG,
  STAGE_STAIRS,
} from "@/app/constants/world.constants";
import { playSfx } from "../../audio/sfx";

import { HoloText } from "../parts";
import { useInteractionState } from "../interactables";
import { useInteractable } from "../useInteractable";

/**
 * THE KEYNOTE STAGE.
 *
 * A truss and glass wings frame the poster and live project demo.
 *
 * ## The screen is the screen
 *
 * `Html` in transform mode lays the DOM out in CSS pixels and puts it on a
 * CSS3D layer. Scale it with `distanceFactor` and the browser chrome floats
 * at some size of its own, in front of the panel, plainly not part of it.
 *
 * So there is no `distanceFactor` here. The div is a fixed pixel size and the
 * group is scaled by `metres(width) / PIXELS` — one CSS pixel maps to one
 * known fraction of a world unit, and the DOM lands exactly on the quad it is
 * supposed to be the face of. Change the panel's size in metres and the
 * mapping follows; change the pixel size and the site gets a different
 * viewport at the same physical size.
 */

/**
 * Pixel size of the embedded browser. Its viewport, not its scale.
 *
 * The aspect has to match the panel's, or the page is stretched: 1280/732 is
 * 1.749 against the panel's 15.4/8.8 = 1.750.
 */
const SCREEN_PIXELS = { width: 1280, height: 732 };

/**
 * CSS pixels drei puts in one world unit, in `transform` mode.
 *
 * Straight out of its source: the inner element's transform is built with
 * `getObjectCSSMatrix(matrix, 1 / ((distanceFactor || 10) / 400))`, so with no
 * `distanceFactor` the factor is 400/10 = 40.
 *
 * This number is the whole reason the first attempt failed. Scaling by
 * `metres(width) / pixels` looks like the obvious mapping and is wrong by
 * exactly this factor — the iframe rendered at 1/40 size, as a thumbnail of a
 * browser window floating near the top of the panel. Nothing errored; it just
 * came out tiny.
 */
const CSS_PX_PER_UNIT = 40;

const COUNT = PROJECTS.length;

const screenOrigin = (): [number, number] => [0, 0];
const Screen = ({
  project,
  live,
}: {
  project: (typeof PROJECTS)[number];
  live: boolean;
}) => {
  /**
   * The scale that pins the DOM to the panel.
   *
   * The div is `SCREEN_PIXELS.width` across and drei lays out 40 CSS pixels
   * per world unit, so the div covers `pixels / 40` world units at scale 1.
   * Scaling by the ratio of what we want to that makes it exactly as wide as
   * the panel.
   */
  const scale =
    (metres(STAGE_RIG.screen.width) * CSS_PX_PER_UNIT) / SCREEN_PIXELS.width;

  const frame = useRef<HTMLIFrameElement>(null);
  const poster = useTexture(
    "/posters/shot" + PROJECTS.indexOf(project) + ".jpg",
    (tex) => {
      (tex as THREE.Texture).colorSpace = THREE.SRGBColorSpace;
    },
  );
  const elapsed = useRef(0);
  const surface=useRef<HTMLDivElement>(null);
  const anchor=useRef<THREE.Group>(null);
  const localPoint=useMemo(()=>new THREE.Vector3(),[]);
  const projectionRef=useRef(new THREE.Matrix4());
  const viewport=useMemo(()=>new THREE.Matrix4(),[]);
  const pixels=useMemo(()=>new THREE.Matrix4().makeScale(metres(STAGE_RIG.screen.width)/1280,-metres(STAGE_RIG.screen.height)/732,1).multiply(new THREE.Matrix4().makeTranslation(-640,-366,0)),[]);
  // Map the iframe plane to CSS pixels using the actual off-axis orbit camera.
  useFrame(({camera,size})=>{
    if(!anchor.current||!surface.current)return;
    const w=size.width/2,h=size.height/2;
    const projection=projectionRef.current;
    viewport.set(w,0,0,w,0,-h,0,h,0,0,0,0,0,0,0,1);
    anchor.current.updateWorldMatrix(true,false);
    camera.updateMatrixWorld();
    const local=anchor.current.worldToLocal(localPoint.copy(camera.position));
    const el=surface.current;
    el.style.display=local.z>metres(1)&&Math.abs(local.x)<local.z*3.8 && Math.abs(local.y)<local.z*1.15?"block":"none";
    projection.copy(viewport).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(anchor.current.matrixWorld).multiply(pixels);
    projection.elements[10]=1;
    el.style.transform="matrix3d("+projection.elements.join(",")+")";
  },.75);
  const { engaged } = useInteractionState();
  const tour = useVisit();
  const { overlay } = useSession();
  const fixed =
    engaged === "projects" ||
    (overlay === "talk" && tour.site === "projects" && tour.phase === "here");
  useFrame((_, delta) => {
    if (!live || !voice.speaking || !frame.current) {
      elapsed.current = 0;
      return;
    }
    elapsed.current += delta;
    if (elapsed.current < 4) return;
    elapsed.current = 0;
    const child = frame.current.contentWindow;
    if (!child) return;
    if (new URL(project.url).origin === window.location.origin)
      child.scrollBy({ top: 230, behavior: "smooth" });
    else
      child.postMessage(
        { type: "portfolio:scroll", pixels: 230 },
        new URL(project.url).origin,
      );
  });
  const posterMesh = (
      <mesh position-z={metres(0.035)}>
        <planeGeometry
          args={[
            metres(STAGE_RIG.screen.width),
            metres(STAGE_RIG.screen.height),
          ]}
        />
        <meshBasicMaterial map={poster} toneMapped={false} />
      </mesh>
    );

  if(!live)return posterMesh;
  const browser = (
    <div
      data-project-screen
      style={{
        width: SCREEN_PIXELS.width,
        height: SCREEN_PIXELS.height,
        overflow: "hidden",
        background:
          "url(/posters/shot" +
          PROJECTS.indexOf(project) +
          ".jpg) center/cover",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 18px",
          background: "#0b1722",
          borderBottom: "1px solid rgba(94,234,212,0.25)",
          flex: "0 0 auto",
        }}
      >
        {["#ff5f57", "#febc2e", "#28c840"].map((colour) => (
          <span
            key={colour}
            style={{
              width: 13,
              height: 13,
              borderRadius: "50%",
              background: colour,
            }}
          />
        ))}
        <span
          style={{
            marginLeft: 10,
            flex: 1,
            fontFamily: "ui-monospace, monospace",
            fontSize: 16,
            color: "#7dd3fc",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {project.url}
        </span>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={project.url}
          style={{ color: "#ffe0a5", fontSize: 18 }}
        >
          {COPY.uiOpenSite}{" "}
        </a>
      </div>

      <iframe
        ref={frame}
        key={project.url}
        className="project-preview-frame"
        src={project.url}
        title={project.name}
        loading="eager"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        referrerPolicy="no-referrer"
        style={{
          flex: 1,
          width: "100%",
          border: 0,
          background: "#fff",
          touchAction: "auto",
          pointerEvents:"auto",
        }}
      />
    </div>
  );
  // CSS3D does not account for the camera's asymmetric projection in inspection mode.
  if(fixed)return <group ref={anchor} position-z={metres(.05)}>
    {posterMesh}<Html key="inspect" calculatePosition={screenOrigin} zIndexRange={[22,21]} wrapperClass="cinema-inspect">
      <div ref={surface} style={{position:"absolute",left:0,top:0,...SCREEN_PIXELS,transformOrigin:"0 0",display:"none"}}>{browser}</div>
    </Html></group>;
  return (
    <Html
      key="walk"
      transform
      occlude="blending"
      scale={scale}
      position={[0, 0, metres(0.05)]}
      wrapperClass="stage-screen"
      pointerEvents="auto"
      zIndexRange={[20, 0]}
    >
      {browser}
    </Html>
  );
};

const ConventionStage = () => {
  const group = useRef<THREE.Group>(null);

  const { index: showing, site, phase } = useVisit();
  const { engaged, inRange } = useInteractionState();
  const live =
    engaged === "projects" ||
    inRange.includes("projects") ||
    (site === "projects" && phase === "here");

  useInteractable({
    ref: group,
    id: "projects",
    label: COPY.uiProjects,
    verb: COPY.uiInspect2,
    /*
     * Tight enough that you have to walk to it.
     *
     * This was 13m, which reaches back to the spawn mark — so the stage
     * claimed the player the instant explore mode started, its prompt masked
     * every other station, and the iframe mounted before anybody had taken a
     * step. An interact radius is a doorway, not a catchment area.
     */
    radius: metres(7),
    cameraFocus: {
      offset: [0, metres(4.2), metres(-3.35)],
      distance: metres(10),
      pitch: 0.2,
      frameSize: [
        metres(STAGE_RIG.screen.width + 0.8),
        metres(STAGE_RIG.screen.height + 1.6),
      ],
    },
  });

  const move = (direction: 1 | -1) => {
    playSfx("click", 0.45);
    selectProject(showing + direction);
  };

  const project = PROJECTS[showing];

  const links = useMemo(() => {
    const out: [string, string][] = [
      [COPY.uiVisitSite, project.url],
      [COPY.uiSource, project.git],
    ];
    if ("devpost" in project && project.devpost)
      out.push([COPY.uiDevpost, project.devpost]);
    return out;
  }, [project]);

  const { riser, screen, truss } = STAGE_RIG;
  const screenMid = STAGE_DECK.height + screen.lift + screen.height / 2;

  return (
    <group
      ref={group}
      position={PROJECTS_STATION.position}
      rotation={[0, PROJECTS_STATION.facing, 0]}
    >
      {/* ------------------------------------------------------- riser --- */}
      <Theater live={live} />

      <mesh position={[0, metres(STAGE_DECK.height / 2), 0]} receiveShadow>
        <boxGeometry
          args={[
            metres(riser.width),
            metres(STAGE_DECK.height),
            metres(riser.depth),
          ]}
        />
        <meshStandardMaterial
          color="#13181f"
          roughness={0.55}
          metalness={0.25}
        />
      </mesh>

      {/* A lit nosing along the front edge, as every real stage has. */}
      <mesh
        position={[
          0,
          metres(STAGE_DECK.height - 0.07),
          metres(riser.depth / 2 + 0.02),
        ]}
      >
        <boxGeometry args={[metres(riser.width), metres(0.1), metres(0.06)]} />
        <meshBasicMaterial color="#5eead4" />
      </mesh>

      {/*
        Steps up at the front.

        Three treads cut as a proper flight: each one sits *on the ground* and
        rises to its own tread height, so the stack reads as solid stair
        rather than as slabs hovering at different heights, which is what two
        centred boxes at fractional heights looked like.

        Each rise stays below the controller's step limit, so the avatar can
        run up the treads one at a time without jumping.
      */}
      {Array.from({ length: STAGE_STAIRS.count }, (_, tier) => {
        const rise = (STAGE_DECK.height * (tier + 1)) / STAGE_STAIRS.count;
        const treadZ =
          STAGE_DECK.halfDepth +
          STAGE_STAIRS.outerCenterOffset -
          tier * STAGE_STAIRS.spacing;

        return (
          <mesh key={tier} position={[0, metres(rise / 2), metres(treadZ)]}>
            <boxGeometry
              args={[
                metres(STAGE_STAIRS.width),
                metres(rise),
                metres(STAGE_STAIRS.treadDepth),
              ]}
            />
            <meshStandardMaterial
              color="#1b222b"
              roughness={0.6}
              metalness={0.3}
            />
          </mesh>
        );
      })}

      {/* A lit strip on the leading edge of the bottom tread. */}
      <mesh position={[0, metres(0.03), metres(riser.depth / 2 + 1.73)]}>
        <boxGeometry args={[metres(6.2), metres(0.06), metres(0.05)]} />
        <meshBasicMaterial color="#5eead4" />
      </mesh>

      {/* ------------------------------------------------- the LED wall --- */}

      <group position={[0, metres(screenMid), metres(-riser.depth / 2 + 0.6)]}>
        {/* A thin lit rim round the panel. */}
        <mesh position={[0, 0, metres(-0.007)]}>
          <planeGeometry
            args={[
              metres(screen.width + screen.bezel),
              metres(screen.height + screen.bezel),
            ]}
          />
          <meshBasicMaterial color="#0f3b52" />
        </mesh>

        <Suspense fallback={null}>
          <Screen project={project} live={live} />
        </Suspense>
      </group>

      {/* ------------------------------------------------- the signage --- */}

      <group
        position={[
          0,
          metres(truss.height + 0.25),
          metres(-riser.depth / 2 + 1.2),
        ]}
      >
        <Text
          font="/fonts/DejaVuSans.ttf"
          fontSize={metres(0.74)}
          anchorX="center"
          anchorY="middle"
        >
          {COPY.uiProjects2}{" "}
          <meshStandardMaterial
            color="#eafff8"
            emissive="#5eead4"
            emissiveIntensity={2.3}
            toneMapped={false}
            transparent
          />
        </Text>
      </group>

      {/* Caption and links, on the riser deck under the screen. */}
      <group
        position={[
          0,
          metres(STAGE_DECK.height + screen.lift - 0.43),
          metres(-riser.depth / 2 + 1.1),
        ]}
      >
        <HoloText size={0.34} color="#e2e8f0" width={screen.width * 0.8}>
          {`${project.name}  ·  ${showing + 1}/${COUNT}`}
        </HoloText>
      </group>

      <group
        position={[
          0,
          metres(STAGE_DECK.height + 0.8),
          metres(riser.depth / 2 - 1.05),
        ]}
      >
        {links.map(([label, href], slot) => (
          <group
            key={label}
            position={[metres((slot - (links.length - 1) / 2) * 3.2), 0, 0]}
            rotation={[-0.35, 0, 0]}
          >
            <mesh
              onPointerOver={() => {
                document.body.style.cursor = "pointer";
                playSfx("chime", 0.12);
              }}
              onPointerOut={() => {
                document.body.style.cursor = "";
              }}
              onClick={(event) => {
                event.stopPropagation(); if(inputState.dragged)return;
                playSfx("open", 0.4);
                window.open(href, "_blank", "noopener,noreferrer");
              }}
            >
              <planeGeometry args={[metres(1.85), metres(0.54)]} />
              <meshStandardMaterial
                color="#0e2a3d"
                emissive="#0b4057"
                emissiveIntensity={0.5}
              />
            </mesh>
            <HoloText
              position={[0, 0, metres(0.05)]}
              size={0.22}
              color="#eaffff"
            >
              {`${label} ↗`}
            </HoloText>
          </group>
        ))}
      </group>

      {/* Step buttons, on the deck either side of the screen. */}
      {[-1, 1].map((direction) => (
        <mesh
          key={direction}
          position={[
            metres(direction * (screen.width / 2 + 0.68)),
            metres(screenMid - screen.height / 4),
            metres(-riser.depth / 2 + 1.55),
          ]}
          rotation={[0, 0, direction > 0 ? -Math.PI / 2 : Math.PI / 2]}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
            playSfx("chime", 0.12);
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
          onClick={(event) => {
            event.stopPropagation(); if(inputState.dragged)return;
            move(direction > 0 ? 1 : -1);
          }}
        >
          <coneGeometry args={[metres(0.35), metres(0.74), 3]} />
          <meshStandardMaterial
            color="#aefff2"
            emissive="#5eead4"
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

export default ConventionStage;
