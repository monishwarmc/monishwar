"use client";
import {Text, RoundedBox} from "@react-three/drei";
import { useState } from "react";
import { ABOUT_STORY, CHANNELS, PORTRAIT, PERSONAL_INFO,COPY,CHAPTERS } from "@/app/constants/portfolio.constants";
import { Exhibit,Label,Picture,Halo,Block,Plinth,ice,gold,night, type XYZ } from "./Exhibit";
import {inputState} from "../../controls/inputState";

function Case({p,d,c,r=.12}:{p:XYZ;d:XYZ;c:string;r?:number}){
 return <RoundedBox args={d} position={p} radius={r} smoothness={3}><meshStandardMaterial color={c} metalness={.25} roughness={.32}/></RoundedBox>
}
export default function AboutHologram(){
 const [frame,setFrame]=useState(0);
 const slides=[
   {picture:PORTRAIT,title:PERSONAL_INFO.name,detail:PERSONAL_INFO.title,story:ABOUT_STORY.products+" "+ABOUT_STORY.systems,year:"Krishnagiri, India"},
   ...CHAPTERS
 ];
 const shot=slides[frame];
 return <Exhibit id="about" title={COPY.uiAboutMe} w={9} h={6}>
   <Plinth r={2.45}/>
   <Case p={[0,.92,0]} d={[.78,1.25,.45]} c="#263747"/>
   <Case p={[0,.55,0]} d={[3.6,.16,1.15]} c="#72868f" r={.07}/>
   <group position-y={3.65}>
     <Case p={[0,0,0]} d={[8.76,5.04,.31]} c="#101722"/>
     <mesh position-z={.163}><planeGeometry args={[8.52,4.79]}/><meshBasicMaterial color="#091525" toneMapped={false}/></mesh>
     <Block p={[0,1.6,.17]} d={[7.73,.015,.01]} c="#526477"/>
     <Label p={[-3.16,1.98,.2]} size={.245}>android tv</Label>
     <Label p={[3.16,1.98,.2]} size={.2} color={ice}>ABOUT ME</Label>
     <Picture p={[-2.63,.14,.21]} w={frame?2.58:2.18} h={2.2} round={!frame} url={shot.picture}/>
     {!frame && <Halo p={[-2.63,.14,.22]} r={1.14} t={.022}/>}
     {[[shot.title,1.26,.41,"#ffffff"],[shot.detail,.69,.196,ice],[shot.story,.14,.225,"#e2ecfc"],[shot.year,-.96,.19,gold]].map(([text,y,size,color])=>
       <Text key={text} font="/fonts/DejaVuSans.ttf" position={[-1.08,Number(y),.22]} anchorX="left" anchorY="top" maxWidth={4.98} fontSize={Number(size)} color={String(color)} material-toneMapped={false}>{text}</Text>)}
     {["Profile","Education","Work"].map((name,i)=>
       <group key={name} position={[(i-1)*2.63,-1.81,.23]} onClick={e=>{e.stopPropagation();if(!inputState.dragged)setFrame(i)}}
         onPointerOver={()=>document.body.style.cursor="pointer"} onPointerOut={()=>document.body.style.cursor=""}>
         <Case p={[0,0,0]} d={[2.44,.69,.098]} c={i===frame?"#1d9385":"#233951"} r={.045}/>
         <Label p={[0,0,.06]} size={.249}>{name}</Label>
       </group>)}
     <group rotation-y={Math.PI} position-z={-.18}>
       <Block p={[0,0,0]} d={[5.6,2.46,.18]}/>
       <Label p={[0,0,.11]} size={.43}>android tv</Label>
     </group>
   </group>
 </Exhibit>
}
export function ContactTower(){
 return <Exhibit id="contact" title={COPY.uiContact} w={10} h={10}>
   <Plinth r={2.35}/>
   <group position={[0,4.05,0]}>
    <Case p={[0,0,0]} d={[4.09,7.04,.47]} r={.225} c="#97a9d4"/>
    <Case p={[0,0,.21]} d={[3.92,6.88,.23]} r={.114} c="#0b152e"/>
    <Case p={[0,3.14,.34]} d={[1,.19,.08]} r={.04} c="#020817"/>
    <Picture p={[0,2.02,.36]} w={1.43} h={1.43} round url={PORTRAIT}/>
    <Halo p={[0,2.02,.37]} r={.76}/>
    <Label p={[0,.92,.37]} size={.31}>{PERSONAL_INFO.name}</Label>
    <Block p={[0,-3.14,.35]} d={[1.31,.053,.04]} c={ice}/>
    {CHANNELS.map(([name,href,icon,color],i)=><group key={name} position={[0,.26-i*.684,.36]} onClick={e=>{e.stopPropagation();if(!inputState.dragged)window.open(href,"_blank","noopener,noreferrer")}} onPointerOver={()=>document.body.style.cursor="pointer"} onPointerOut={()=>document.body.style.cursor=""}>
       <Case p={[0,0,0]} d={[3.35,.593,.096]} c={color} r={.046}/>
       <Picture p={[-1.3,0,.064]} w={.39} h={.39} url={"/logo/"+icon+".png"}/>
       <Label p={[0,0,.065]} size={.254}>{name}</Label>
       <Label p={[1.36,0,.065]} size={.26}>{"↗"}</Label>
    </group>)}
    <group rotation-y={Math.PI} position-z={-.27}>
      <Case p={[-1.15,2.56,0]} d={[1.45,1.53,.21]} c="#627499"/>
      {[[ -1.44,2.87],[-.85,2.54],[-1.44,2.22]].map(([x,y])=><group key={y} position={[x,y,.11]}><mesh><circleGeometry args={[.26,24]}/><meshStandardMaterial color={night}/></mesh><Halo p={[0,0,.02]} r={.256} t={.02}/></group>)}
      <Label p={[0,0,.04]} size={.4}>{COPY.uiContact}</Label>
    </group>
   </group>
   <group position-y={5.46}>
    {[3.26,3.5].map(r=><mesh key={r}><torusGeometry args={[r,.16,12,55,Math.PI]}/><meshStandardMaterial color={r===3.5?gold:night}/></mesh>)}
    {[-1,1].map(i=><group key={i} position={[3.38*i,0,0]}>
      <Block p={[0,-.63,0]} d={[.31,1.52,.42]} c={gold}/>
      <group rotation-z={i*.13} position-y={-1.82}>
       <Case p={[0,0,0]} d={[1.22,2.47,1.74]} c="#283053" r={.51}/>
       <Case p={[-i*.56,0,0]} d={[.46,2.25,1.67]} c="#111526" r={.22}/>
       <Halo p={[0,0,.88]} r={.32} c={ice}/>
      </group>
    </group>)}
   </group>
 </Exhibit>
}
