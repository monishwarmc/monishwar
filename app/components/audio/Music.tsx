"use client";
import { COPY } from "../../constants/portfolio.constants";

import { useRef, useState, useEffect } from "react";
import { useSettings } from "../settings/settings";
import { RADIO } from "@/app/constants/portfolio.constants";
import { voice } from "./voice";
import { useSession } from "../contexts/SessionContext";
export default function Music() {
  const { overlay,exploring } = useSession();
  const { muted, masterVolume } = useSettings();
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(()=>{if(!exploring) ref.current?.pause()},[exploring]);
  const [on, toggle] = useState(false);
  useEffect(() => {
    const update = () => {
      const audio = ref.current;
      if (!audio) return;
      audio.muted = muted;
      audio.volume = masterVolume * (voice.speaking ? 0.09 : 0.68);
    };
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, [muted, masterVolume, overlay]);
  return (
    <>
      <audio id="island-music" ref={ref} onPlay={()=>toggle(true)} onPause={()=>toggle(false)} loop preload="none" src={RADIO.track} />
      {exploring && overlay==="none" && (
        <button
          aria-label={on ? COPY.uiPauseMusic : COPY.uiPlayMusic}
          aria-pressed={on}
          className="pointer-events-auto absolute left-3 top-3 h-10 w-10 rounded-full border border-teal-100/30 bg-slate-950/80 text-xl text-teal-100 max-[450px]:top-[72px]"
          onClick={async () => {

            const a = ref.current;
            if (!a) return;
            if (on) {
              a.pause();
              toggle(false);
            } else {
              try {
                await a.play();
                toggle(true);
              } catch {
                toggle(false);
              }
            }
          }}
        >
          {on ? "Ⅱ" : "♫"}
        </button>
      )}
    </>
  );
}
