"use client";
import { Cinema } from "./Pavilion";
import { Block, Label, ice } from "./Exhibit";
import { metres } from "@/app/constants/world.constants";
import { PROJECTS,COPY } from "@/app/constants/portfolio.constants";
import { selectProject,useVisit } from "../visit";
import { inputState } from "../../controls/inputState";

export function Theater({live}:{live:boolean}){
 const {index}=useVisit();
 return <group scale={metres(1)} position-z={metres(-3.6)}>
  <Cinema live={live}/>
  <Block p={[0,4.55,-.32]} d={[13.9,9.1,.42]} c="#10192e"/>
  <Block p={[0,9,-.06]} d={[14.25,1.36,.63]} c="#19385d"/>
  <group position={[0,4.3,-.57]} rotation-y={Math.PI}>
    <Label p={[0,1,0]} size={.66} width={13} color={ice}>{COPY.uiProjects2}</Label>
    <Label p={[0,-.1,0]} size={.42}>{PROJECTS[index].name}</Label>
  </group>
  {[-1,1].map(i=><group key={i}>
    {[0,1,2,3].map(j=><group key={j} position={[i*6.76,4.52,.65+j*1.89]}>
      <Block p={[0,0,0]} d={[.32,9,.28]} c="#5383aa"/>
      <mesh position-z={.152}><boxGeometry args={[.08,8.8,.02]}/><meshBasicMaterial color={i<0?ice:"#b49cff"}/></mesh>
    </group>)}
    <Block p={[i*6.72,9.12,3.1]} d={[.72,.35,7.3]} c="#234161"/>
    {[0,1,2,3,4].map(j=><group position={[i*(5.66+j*.198),4.5,.18]} key={j}>
       <Block p={[0,0,0]} d={[.11,7.3,.25]} c="#335170"/>
       <mesh position-z={.14}><boxGeometry args={[.08,2+j*.64,.04]}/><meshBasicMaterial color={i<0?ice:"#ac97ff"}/></mesh>
    </group>)}
    {[0,1,2].map(j=><group key={j} position={[i*4.95,1.42,2.18+j*1.85]} rotation-y={-i*.68}
      onClick={e=>{e.stopPropagation();if(!inputState.dragged)selectProject((i<0?0:3)+j)}}>
      <Block p={[0,-.6,0]} d={[.23,1.15,.28]}/>
      <Block p={[0,0,0]} d={[1.32,.89,.14]} c={index===(i<0?0:3)+j?"#108574":"#24335a"}/>
      <Label p={[0,0,.09]} size={.48}>{"0"+((i<0?1:4)+j)}</Label>
    </group>)}
  </group>)}
  {[1.2,3.7,6.24].map(z=><group key={z} position-z={z}>
    <Block p={[0,9.36,0]} d={[14,.23,.23]} c="#42567c"/>
    <mesh position-y={9.22}><boxGeometry args={[12,.045,.16]}/><meshBasicMaterial color={ice}/></mesh>
  </group>)}
 </group>
}
