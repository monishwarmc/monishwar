"use client";
import { COPY } from "../../../constants/portfolio.constants";

import { useSession } from "../../contexts/SessionContext";
import { useSettings, updateSettings } from "../../settings/settings";
import { useIsTouch } from "../../hooks/useIsTouch";
import { describeKey } from "@/app/constants/controls.constants";
export default function Onboarding() {
  const { overlay, setOverlay } = useSession(),
    { bindings, showHelpOnStart } = useSettings(),
    touch = useIsTouch();
  if (overlay !== "guide") return null;
  const moves = [
    [
      "walk",
      COPY.uiExplore,
      touch ? COPY.uiUseTheLeftStick : COPY.uiWasdOrArrows,
    ],
    [
      "run",
      COPY.uiLookAround,
      touch ? COPY.uiSwipeTheRightSide : COPY.uiDragToOrbit,
    ],
    [
      "jump",
      COPY.uiJump,
      touch ? COPY.uiTapJump : describeKey(bindings.jump[0]),
    ],
    [
      "wave",
      COPY.uiInteract,
      touch
        ? COPY.uiTapTheNearbyPrompt
        : describeKey(bindings.interact[0]) + " near an exhibit",
    ],
  ];
  return (
    <div className="pointer-events-auto absolute inset-0 z-50 grid place-items-center bg-black/30 backdrop-blur-sm">
      <section
        data-scrollable
        role="dialog"
        aria-label={COPY.uiQuickStart}
        className="[text-shadow:0_1px_6px_#000] max-h-[94dvh] w-[min(92vw,630px)] overflow-y-auto rounded-[26px] border border-teal-100/25 bg-transparent p-5 text-white shadow-2xl sm:p-7"
      >
        <header className="flex items-center justify-between">
          <small className="text-xs tracking-[.3em] text-teal-200">
            {COPY.uiMonishwar3dPortfolio}{" "}
          </small>
          <button
            aria-label={COPY.uiCloseTheTour}
            onClick={() => setOverlay("none")}
            className="rounded-full border border-white/20 px-3 py-1"
          >
            ✕
          </button>
        </header>
        <h2 className="my-2 text-3xl font-semibold tracking-tight">
          {COPY.uiWantMeToShowYouAround}{" "}
        </h2>
        <p className="mb-5 text-sm text-slate-300">
          {COPY.uiAskMeAboutAProjectAnd}{" "}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {moves.map(([icon, title, tip]) => (
            <div
              key={icon}
              className="rounded-2xl bg-black/20 p-3 text-center"
            >
              <div
                className="mx-auto mb-2 h-16 w-16 rounded-full bg-cover"
                style={{ backgroundImage: "url(/emotes/" + icon + ".png)" }}
              />
              <b className="text-sm">{title}</b>
              <p className="text-xs text-teal-100">{tip}</p>
            </div>
          ))}
        </div>
        <div className="my-4 flex gap-3 text-sm font-semibold">
          <button
            className="flex-1 rounded-2xl bg-teal-200 p-3 text-slate-950"
            onClick={() => setOverlay("talk")}
          >
            {COPY.uiTalkToMe}{" "}
          </button>
          <button
            className="flex-1 rounded-2xl border border-white/25 p-3"
            onClick={() => setOverlay("none")}
          >
            {COPY.uiExploreFreely}{" "}
          </button>
        </div>
        <label className="flex gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={!showHelpOnStart}
            onChange={(e) =>
              updateSettings({ showHelpOnStart: !e.target.checked })
            }
          />{" "}
          {COPY.uiSkipThisNextTime}{" "}
        </label>
      </section>
    </div>
  );
}
