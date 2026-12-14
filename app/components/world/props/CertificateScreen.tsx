"use client";

import { Suspense } from "react";
import { CERTIFICATIONS as works, COPY } from "@/app/constants/portfolio.constants";
import { inputState } from "../../controls/inputState";
import { openCertificate, step, useCertificateFocus } from "../certificates";
import { Exhibit, Label, Picture, Block, gold, ice, Halo } from "./Exhibit";
import { Gallery } from "./Pavilion";

const count = works.length;
const hover = {
  onPointerOver: () => { document.body.style.cursor = "pointer"; },
  onPointerOut: () => { document.body.style.cursor = ""; },
};

function Artwork({ index, featured=false }: { index: number; featured?: boolean }) {
  const art = works[index];
  const w = featured ? 4.45 : 3.12;
  const h = featured ? 3.12 : 2.28;
  const trim = featured ? gold : "#c5b295";
  return (
    <group {...hover} onClick={e=>{
      e.stopPropagation();
      if (!inputState.dragged) openCertificate(art.name);
    }}>
      <Block p={[0,0,0]} d={[w+.56,h+.56,.16]} c="#101b21"/>
      <Block p={[0,0,.083]} d={[w+.49,h+.49,.08]} c={trim}/>
      <Block p={[0,0,.13]} d={[w+.35,h+.35,.05]} c="#392d26"/>
      <Block p={[0,0,.163]} d={[w+.28,h+.28,.034]} c="#f7eedc"/>
      <Suspense fallback={null}>
        <Picture p={[0,0,.19]} w={w} h={h} url={art.img}/>
      </Suspense>
      <Block p={[0,h/2+.53,.17]} d={[w*.54,.095,.38]} c={trim}/>
      <mesh position={[0,h/2+.465,.29]}>
        <boxGeometry args={[w*.49,.036,.16]}/>
        <meshBasicMaterial color="#ffedbd" toneMapped={false}/>
      </mesh>
      <group position={[0,-h/2-.83,.08]}>
        <Block p={[0,0,0]} d={[w+.1,.8,.09]} c="#12222c"/>
        <Label p={[0,.12,.06]} width={w-.1} size={.151}>{art.name}</Label>
        <Label p={[0,-.2,.06]} color={gold} size={.117}>{art.issuer+"   ·   "+art.issued}</Label>
      </group>
    </group>
  );
}

export default function CertificateScreen() {
  const { index } = useCertificateFocus();
  return (
    <Exhibit id="certificates" title={COPY.uiCertificateGallery} w={13.7} h={9.3}>
      <Gallery/>
      <Block p={[0,3.24,-.42]} d={[4.32,6.34,.28]} c="#203945"/>
      <Label p={[0,5.99,.08]} size={.23} color={gold}>
        {"THE COLLECTION     /     "+String(index+1).padStart(2,"0")+"  of  "+count}
      </Label>
      <group position={[0,3.44,.06]}><Artwork index={index} featured/></group>
      {([-1,1] as const).map(side=>
        <group key={side}>
          <group position={[side*5.84,3.1,3.76]} rotation-y={-side*Math.PI/2}>
            <Artwork index={(index+side+count)%count}/>
          </group>
          <group position={[side*4.11,0,.63]} rotation-y={-side*.29}>
            <Block p={[0,3.24,-.42]} d={[4.32,6.34,.28]} c="#1d3440"/>
            <Block p={[0,6.4,-.16]} d={[4.3,.12,.57]} c="#a07649"/>
            {/* A pair of brass kinetic-art reliefs flank the changing central print. */}
            <group position={[side*.16,3.71,-.21]}>
              {[0,1,2,3,4].map(k=>
                <group key={k} rotation-z={side*k*.48} position-z={k*.018} scale-x={.52}>
                  <Halo p={[0,0,0]} r={1.33} t={.018} c={k===2?ice:gold}/>
                </group>)}
              <mesh><icosahedronGeometry args={[.29,1]}/><meshStandardMaterial color={gold} metalness={.5}/></mesh>
            </group>
            <group position={[0,1.46,.02]} {...hover} onClick={e=>{
              e.stopPropagation();
              if(!inputState.dragged) step(side);
            }}>
              <Block p={[0,0,0]} d={[2.08,.68,.15]} c="#13242e"/>
              <Label p={[0,0,.09]} size={.22} color={ice}>{side<0?"‹  Previous":"Next  ›"}</Label>
            </group>
          </group>
        </group>
      )}
    </Exhibit>
  );
}
