"use client";
import { addZoom } from "../controls/inputState";
import { COPY } from "../../constants/portfolio.constants";

import CloseIcon from "@mui/icons-material/Close";
import LaunchIcon from "@mui/icons-material/Launch";
import VerifiedIcon from "@mui/icons-material/Verified";
import { press } from "../audio/sfx";
import { useSettings } from "../settings/settings";
import { destinationFor, SKILL_BRANCHES } from "../world/skills";
import { openCertificate } from "../world/certificates";
import { release, useInteractionState } from "../world/interactables";

/**
 * The skill tree as a list, opened by pressing E at the tree.
 *
 * The tree itself is the good way to read this — logos hanging on branches,
 * point at one for its name, click it for its docs. But that needs a pointer
 * and a clear shot at a fruit fourteen metres up, and a phone has neither. So
 * this is the same information flat, where every skill is a tap away.
 *
 * ## It is not one of the `overlay` panels
 *
 * Settings, emotes and the guide all live in the session's `overlay` union.
 * This one does not: it is open exactly when the tree is the engaged
 * interactable, so there is a single piece of state rather than two that have
 * to agree. That also means it closes itself for free — opening any real
 * overlay calls `resetInteractions`, and Escape already releases whatever is
 * engaged before it touches anything else.
 */
const SkillsPanel = () => {
  const { engaged } = useInteractionState();
  const { hudOpacity } = useSettings();

  if (engaged !== "skillTree") return null;

  const close = () => {
    press();
    // Let go of the tree rather than just hiding; the two are the same thing.
    release();
  };

  /**
   * Same destination the fruit gives: certificate first, documentation
   * second. The list and the tree are two views of one thing, and a skill
   * that proves itself with a certificate on the tree should not quietly
   * send you to someone else's docs here.
   */
  const open = (skill: string) => {
    const destination = destinationFor(skill);
    if (!destination) return;

    press();

    if (destination.kind === "certificate") {
      openCertificate(destination.certificate.name);
      return;
    }

    window.open(destination.url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      style={{ opacity: hudOpacity }}
      className="pointer-events-none absolute left-3 right-3 bottom-3 z-40 flex h-[39dvh] min-[720px]:h-auto max-h-[39dvh] min-[720px]:bottom-auto min-[720px]:left-auto min-[720px]:top-[72px] min-[720px]:max-h-[calc(100dvh-84px)] min-[720px]:w-[min(35vw,370px)]"
    >
      <div className="ui-panel pointer-events-auto flex max-h-full w-full flex-col overflow-hidden rounded-2xl border shadow-2xl shadow-black/50">
        <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="mb-1 text-[10px] tracking-[0.2em] text-emerald-300/80">
              {COPY.uiFieldNotes01}
            </p>
            <h2 className="text-lg font-semibold text-white">
              {COPY.uiSkillTree}
            </h2>
            <p className="text-xs text-white/50">
              {COPY.orbitHint}
              {([1,-1] as const).map(dir=><button key={dir} aria-label={dir===1?"Zoom out":"Zoom in"} className="mx-1 size-8 rounded-full bg-white/15 text-lg text-white" onClick={()=>addZoom(dir*.1)}>{dir===1?"−":"+"}</button>)}
              <button className="text-teal-200 underline" onClick={()=>window.dispatchEvent(new Event("island-reset"))}>{COPY.resetView}</button>
            </p>
          </div>

          <button
            type="button"
            aria-label={COPY.uiClose}
            onClick={close}
            className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <CloseIcon fontSize="small" />
          </button>
        </header>

        <div
          data-scrollable
          className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4"
        >
          {SKILL_BRANCHES.map((branch) => (
            <section key={branch.id}>
              <h3
                className="mb-2 flex items-center gap-2 text-sm font-medium"
                style={{ color: branch.colour }}
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: branch.colour }}
                />
                {branch.label}
                <span className="text-xs font-normal text-white/30">
                  {branch.skills.length}
                </span>
              </h3>

              <div className="flex flex-wrap gap-2">
                {branch.skills.map((skill) => {
                  // Where this skill leads, if anywhere — a certificate if it
                  // earned one, otherwise the official documentation.
                  const destination = destinationFor(skill);
                  const docs = Boolean(destination);

                  return (
                    <button
                      key={skill}
                      type="button"
                      disabled={!docs}
                      onClick={() => open(skill)}
                      className={`flex touch-none items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        docs
                          ? "border-white/20 bg-white/5 text-white/85 hover:border-white/40 hover:bg-white/15 active:scale-95"
                          : "cursor-default border-white/10 text-white/40"
                      }`}
                    >
                      {skill}
                      {destination?.kind === "certificate" && (
                        <VerifiedIcon
                          style={{ fontSize: 13 }}
                          className="text-emerald-300/80"
                        />
                      )}
                      {destination?.kind === "docs" && (
                        <LaunchIcon
                          style={{ fontSize: 12 }}
                          className="opacity-50"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <footer className="border-t border-white/10 px-5 py-3 text-xs text-white/40">
          {COPY.uiLinksOpenInANewTab}{" "}
        </footer>
      </div>
    </div>
  );
};

export default SkillsPanel;
