"use client";

import { COPY } from "../../constants/portfolio.constants";
import { release, useInteractionState } from "../world/interactables";
import {
  openCertificate,
  useCertificateFocus,
  step,
} from "../world/certificates";
import { addLook, addZoom } from "../controls/inputState";
import { selectProject, useVisit, walkTo } from "../world/visit";
import {
  STATION_NAMES,
  CHAPTERS,
  CHANNELS,
  PORTRAIT,
  ABOUT_STORY,
  PROJECTS,
  CERTIFICATIONS,
  EDUCATION,
  PERSONAL_INFO,
  LANGUAGES,
} from "@/app/constants/portfolio.constants";
const pill =
  "inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 hover:bg-teal-300/20 text-sm";
export default function Inspect() {

  const { engaged } = useInteractionState(),
    tour = useVisit(),
    cert = useCertificateFocus();
  if (
    !engaged ||
    engaged === "skillTree" ||
    !(engaged in STATION_NAMES) ||
    cert.opened
  )
    return null;
  const id = engaged as keyof typeof STATION_NAMES;
  const project = PROJECTS[tour.index],
    art = CERTIFICATIONS[cert.index],
    record = CHAPTERS.find((x) => x.id === id);
  const pages =
    id === "certificates"
      ? CERTIFICATIONS.length
      : id === "projects"
        ? PROJECTS.length
        : 0;
  const n = id === "projects" ? tour.index : cert.index;
  const turn = (d: 1 | -1) =>
    id === "projects" ? selectProject(n + d) : step(d);
  const image =
    record?.picture ??
    (id === "certificates"
      ? art.img
      : id === "projects"
        ? "/posters/shot" + n + ".jpg"
        : PORTRAIT);
  const title =
    record?.title ??
    (id === "certificates"
      ? art.name
      : id === "projects"
        ? project.name
        : PERSONAL_INFO.name);
  return (
    <aside

      data-scrollable
      role="dialog"
      aria-label={STATION_NAMES[id]}
      className="pointer-events-auto absolute right-3 bottom-3 left-3 z-40 flex max-h-[39dvh] flex-col rounded-[26px] border border-emerald-100/20 bg-[#0b1625]/95 p-4 text-white shadow-2xl min-[720px]:left-auto min-[720px]:top-[72px] min-[720px]:bottom-auto min-[720px]:max-h-[calc(100dvh-84px)] min-[720px]:w-[min(35vw,370px)]"
    >
      <header className="mb-2 flex shrink-0 items-center justify-between">
        <b className="text-xs uppercase tracking-[.18em] text-teal-200">
          {STATION_NAMES[id]}
        </b>
        <button
          onClick={release}
          className="rounded-full bg-white/10 px-3 py-2 text-xs"
        >
          {COPY.uiExitView}
        </button>
      </header>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-teal-200">
        <span>{COPY.orbitHint}</span>
        {([1,-1] as const).map(dir=><button key={dir} aria-label={dir===1?"Zoom out":"Zoom in"} className="size-8 rounded-full bg-white/15 text-lg" onClick={()=>addZoom(dir*.1)}>{dir===1?"−":"+"}</button>)}
        {id==="certificates" && <button className="rounded-full bg-teal-200 px-3 py-2 text-slate-900" onClick={()=>void walkTo("certificates")}>Walk inside</button>}
        <button className="underline" onClick={()=>window.dispatchEvent(new Event("island-reset"))}>{COPY.resetView}</button>
        {id==="projects" && <>
          <span>Scroll the demo directly. Drag outside it to orbit.</span>
          {([-1,1] as const).map(d=><button key={d} className="rounded-full bg-white/15 px-3 py-2"
            aria-label={d===1?"Orbit right":"Orbit left"} onClick={()=>addLook(-d*65,0)}>{d===1?"↷":"↶"}</button>)}
        </>}
        {id==="projects" && <button className="rounded-full bg-teal-200 px-2 py-1 text-slate-900" onClick={()=>window.dispatchEvent(new Event("island-seat"))}>{COPY.seatView}</button>}
      </div>
      <div className="overflow-y-auto overscroll-contain pr-1 text-sm leading-relaxed text-slate-200">
        <img
          src={image}
          alt={title}
          className={
            image === PORTRAIT
              ? "float-left mr-4 mb-2 size-20 rounded-full border-2 border-amber-200 object-cover"
              : "mb-2 max-h-[22dvh] w-full rounded-xl bg-black/20 object-contain max-[719px]:float-left max-[719px]:mr-3 max-[719px]:w-1/3"
          }
        />
        <h2 className="mb-1 text-lg font-bold leading-tight text-white">
          {title}
        </h2>
        {record && (
          <>
            <p className="text-amber-200">{record.year}</p>
            {id === "portal" && <p>{EDUCATION[0].institution}</p>}
            <p>{record.detail}</p>
            <p className="mt-3 border-l-2 border-teal-300 pl-3">
              {record.story}
            </p>
          </>
        )}
        {id === "about" && (
          <>
            <p className="text-teal-200">{PERSONAL_INFO.title}</p>
            <p>{PERSONAL_INFO.location}</p>
            <div className="clear-both space-y-2 pt-3">
              {Object.values(ABOUT_STORY).map((s) => (
                <p key={s}>{s}</p>
              ))}
              <p className="text-amber-200">
                {LANGUAGES.map((l) => l.name).join(" · ")}
              </p>
            </div>
          </>
        )}
        {id === "contact" && (
          <>
            <p>{PERSONAL_INFO.location}</p>
            <div className="clear-both grid grid-cols-2 gap-2 pt-3">
              {CHANNELS.map(([name, url, icon, color]) => (
                <a
                  className={pill}
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    width={26}
                    height={26}
                    className="rounded-lg p-1"
                    style={{ background: color }}
                    src={"/logo/" + icon + ".png"}
                    alt=""
                  />
                  {name} ↗
                </a>
              ))}
            </div>
          </>
        )}
        {id === "projects" && (
          <>
            <p className="text-amber-200">
              {project.startDate} — {project.endDate}
            </p>
            <p>{project.description}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                [COPY.uiLiveSite, project.url],
                [COPY.uiGithub, project.git],
              ].map(([label, url]) => (
                <a
                  key={label}
                  className={pill}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={url}
                >
                  {label}
                </a>
              ))}
            </div>
          </>
        )}
        {id === "certificates" && (
          <>
            <p>{art.issuer}</p>
            <button className={pill} onClick={() => openCertificate(art.name)}>
              {COPY.uiViewCertificate}
            </button>
          </>
        )}
      </div>
      {!!pages && (
        <footer className="mt-2 flex shrink-0 items-center justify-between text-xs">
          <button className={pill} onClick={() => turn(-1)}>
            {COPY.uiPrev}
          </button>
          {n + 1} / {pages}
          <button className={pill} onClick={() => turn(1)}>
            {COPY.uiNext2}
          </button>
        </footer>
      )}
    </aside>
  );
}
