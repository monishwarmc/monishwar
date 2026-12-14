"use client";
import { COPY } from "../../constants/portfolio.constants";

import Image from "next/image";

import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CONTROL_LABELS,
  ControlName,
  FOLLOW_CAMERA,
  describeKey,
} from "@/app/constants/controls.constants";
import { press } from "../audio/sfx";
import { useSession } from "../contexts/SessionContext";
import { useMonishwar } from "../contexts/MonishwarContext";
import { useIsTouch } from "../hooks/useIsTouch";
import {
  FrameLimit,
  Quality,
  resetSettings,
  setBinding,
  updateSettings,
  useSettings,
} from "../settings/settings";
import {
  getFullscreenServerSnapshot,
  getFullscreenSnapshot,
  isFullscreenSupported,
  subscribeFullscreen,
  toggleFullscreen,
} from "./fullscreen";
import { EMOTES, EXTRA_EMOTES } from "./emotes";
import { startEmote } from "../controls/emoteState";
import {
  DangerButton,
  Section,
  Segmented,
  Slider,
  Toggle,
} from "./primitives/Controls";

const TABS = [
  { id: "controls", label: COPY.uiControls },
  { id: "camera", label: COPY.uiCamera },
  { id: "movement", label: COPY.uiMove2 },
  { id: "display", label: COPY.uiDisplay },
  { id: "keys", label: COPY.uiKeys },
  { id: "session", label: COPY.uiSession },
] as const;

type TabId = (typeof TABS)[number]["id"];

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Captures the next key press and assigns it to the action being rebound. */
const useKeyCapture = (
  capturing: ControlName | null,
  onCaptured: (name: ControlName, key: string) => void,
  onCancel: () => void,
) => {
  useEffect(() => {
    if (!capturing) return;

    const handle = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (event.key === "Escape") onCancel();
      else onCaptured(capturing, event.key);
    };

    // Capture phase so drei's own window listener does not act on the press
    // the player is only trying to assign.
    window.addEventListener("keydown", handle, { capture: true });
    return () =>
      window.removeEventListener("keydown", handle, { capture: true });
  }, [capturing, onCaptured, onCancel]);
};

const KeyBindingRow = ({
  name,
  label,
  keys,
  capturing,
  onStartCapture,
  onRemove,
}: {
  name: ControlName;
  label: string;
  keys: string[];
  capturing: boolean;
  onStartCapture: (name: ControlName) => void;
  onRemove: (name: ControlName, key: string) => void;
}) => (
  <div className="flex items-center justify-between gap-3 py-2">
    <span className="text-sm text-white/85">{label}</span>

    <div className="flex flex-wrap items-center justify-end gap-1">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          // A binding needs at least one key or the action becomes unreachable.
          disabled={keys.length < 2}
          onClick={() => onRemove(name, key)}
          title={
            keys.length < 2 ? COPY.uiAddAnotherKeyFirst : COPY.uiRemoveThisKey
          }
          className="rounded border border-white/25 bg-white/10 px-2 py-1 font-mono text-[11px] uppercase text-white/85 enabled:hover:border-red-400/70 enabled:hover:text-red-300 disabled:opacity-60"
        >
          {describeKey(key)}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onStartCapture(name)}
        className={`rounded border px-2 py-1 text-[11px] ${
          capturing
            ? "animate-pulse border-emerald-300 bg-emerald-400/25 text-emerald-100"
            : "border-white/25 text-white/60 hover:border-white/50 hover:text-white"
        }`}
      >
        {capturing ? COPY.uiPressAKey : "+"}
      </button>
    </div>
  </div>
);

/**
 * Everything the player can change, in one sheet.
 *
 * It is a right-hand drawer on a wide screen and a full-height sheet on a
 * phone, because a drawer narrower than a thumb is no use in landscape.
 */
const SettingsPanel = () => {
  const { overlay, setOverlay, stopExploring, exploring } = useSession();
  const { setAnimation } = useMonishwar();
  const settings = useSettings();
  const isTouch = useIsTouch();

  const [tab, setTab] = useState<TabId>("controls");
  const [capturing, setCapturing] = useState<ControlName | null>(null);

  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    getFullscreenSnapshot,
    getFullscreenServerSnapshot,
  );

  useKeyCapture(
    capturing,
    (name, key) => {
      const existing = settings.bindings[name];
      if (!existing.includes(key)) setBinding(name, [...existing, key]);
      setCapturing(null);
    },
    () => setCapturing(null),
  );

  if (overlay !== "settings") return null;

  const close = () => {
    setCapturing(null);
    setOverlay("none");
  };

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <aside className="ui-panel flex h-full w-full max-w-[26rem] flex-col border-l border-white/10 shadow-2xl sm:w-[26rem]">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              {COPY.uiSettings}
            </h2>
            <p className="text-[11px] text-white/45">
              {COPY.uiSavedOnThisDevice}
            </p>
          </div>
          <button
            type="button"
            aria-label={COPY.uiCloseSettings}
            onClick={close}
            className="rounded-full p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <CloseIcon fontSize="small" />
          </button>
        </header>

        {/* Six tabs have to fit 416px without the last one hanging off the
            edge, so they wrap rather than scroll out of sight. */}
        <nav className="flex flex-wrap gap-1 border-b border-white/10 px-2 py-2">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                tab === id
                  ? "bg-emerald-400/90 text-black"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div
          data-scrollable
          className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8"
        >
          {tab === "controls" && (
            <>
              <Section title={COPY.uiLook}>
                <Slider
                  label={COPY.uiLookSensitivity}
                  value={settings.lookSensitivity}
                  min={0.3}
                  max={3}
                  step={0.05}
                  format={(value) => `${value.toFixed(2)}×`}
                  onChange={(lookSensitivity) =>
                    updateSettings({ lookSensitivity })
                  }
                />
                <Toggle
                  label={COPY.uiInvertLookVertical}
                  value={settings.invertLookY}
                  onChange={(invertLookY) => updateSettings({ invertLookY })}
                />
                <Toggle
                  label={COPY.uiInvertLookHorizontal}
                  hint={COPY.uiFlipsTheOrbitDirectionAwayFrom}
                  value={settings.invertLookX}
                  onChange={(invertLookX) => updateSettings({ invertLookX })}
                />
              </Section>

              <Section title={COPY.uiTouchHud}>
                <Toggle
                  label={COPY.uiLeftHandedLayout}
                  hint={COPY.uiStickOnTheRightActionsOn}
                  value={settings.mirrorHud}
                  onChange={(mirrorHud) => updateSettings({ mirrorHud })}
                />
                <Toggle
                  label={COPY.uiFloatingStick}
                  hint={COPY.uiTheStickReSeatsWhereverYour}
                  value={settings.floatingStick}
                  onChange={(floatingStick) =>
                    updateSettings({ floatingStick })
                  }
                />
                <Slider
                  label={COPY.uiStickSize}
                  value={settings.stickScale}
                  min={0.7}
                  max={1.5}
                  step={0.05}
                  format={percent}
                  onChange={(stickScale) => updateSettings({ stickScale })}
                />
                <Slider
                  label={COPY.uiHudOpacity}
                  value={settings.hudOpacity}
                  min={0.3}
                  max={1}
                  step={0.05}
                  format={percent}
                  onChange={(hudOpacity) => updateSettings({ hudOpacity })}
                />
                <Toggle
                  label={COPY.uiHapticFeedback}
                  hint={COPY.uiShortBuzzOnHudPressesWhere}
                  value={settings.hapticFeedback}
                  onChange={(hapticFeedback) =>
                    updateSettings({ hapticFeedback })
                  }
                />
              </Section>

              <Section title={COPY.uiAdvanced}>
                <Toggle
                  label={COPY.uiSteeringCancelsAutoRun}
                  hint={COPY.uiOffTheStickSteersWhileAuto}
                  value={settings.autoRunCancelsOnSteer}
                  onChange={(autoRunCancelsOnSteer) =>
                    updateSettings({ autoRunCancelsOnSteer })
                  }
                />
                <Toggle
                  label={COPY.uiFullTiltRuns}
                  hint={COPY.uiPushingTheStickToTheRim}
                  value={settings.stickFullTiltRuns}
                  onChange={(stickFullTiltRuns) =>
                    updateSettings({ stickFullTiltRuns })
                  }
                />
                <Toggle
                  label={COPY.uiShowKeyHints}
                  value={settings.showKeyHints}
                  onChange={(showKeyHints) => updateSettings({ showKeyHints })}
                />
                <Toggle
                  label={COPY.uiShowCompass}
                  value={settings.showCompass}
                  onChange={(showCompass) => updateSettings({ showCompass })}
                />
              </Section>
            </>
          )}

          {tab === "camera" && (
            <Section title={COPY.uiThirdPersonCamera}>
              <Slider
                label={COPY.uiDistance}
                value={settings.cameraDistance}
                min={FOLLOW_CAMERA.minDistance}
                max={FOLLOW_CAMERA.maxDistance}
                step={0.01}
                format={(value) => value.toFixed(2)}
                onChange={(cameraDistance) =>
                  updateSettings({ cameraDistance })
                }
              />
              <Slider
                label={COPY.uiShoulderHeight}
                value={settings.cameraHeight}
                min={0.015}
                max={0.08}
                step={0.002}
                format={(value) => value.toFixed(3)}
                onChange={(cameraHeight) => updateSettings({ cameraHeight })}
              />
              <Slider
                label={COPY.uiFieldOfView}
                value={settings.fieldOfView}
                min={50}
                max={100}
                step={1}
                format={(value) => `${value.toFixed(0)}°`}
                onChange={(fieldOfView) => updateSettings({ fieldOfView })}
              />
              <Slider
                label={COPY.uiFollowSmoothing}
                value={settings.cameraSmoothing}
                min={0.3}
                max={2.5}
                step={0.05}
                format={(value) => `${value.toFixed(2)}×`}
                onChange={(cameraSmoothing) =>
                  updateSettings({ cameraSmoothing })
                }
              />
            </Section>
          )}

          {tab === "movement" && (
            <Section title={COPY.uiAvatar}>
              <Slider
                label={COPY.uiWalkSpeed}
                value={settings.walkSpeed}
                min={0.02}
                max={0.12}
                step={0.005}
                format={(value) => value.toFixed(3)}
                onChange={(walkSpeed) => updateSettings({ walkSpeed })}
              />
              <Slider
                label={COPY.uiRunSpeed}
                value={settings.runSpeed}
                min={0.06}
                max={0.3}
                step={0.005}
                format={(value) => value.toFixed(3)}
                onChange={(runSpeed) => updateSettings({ runSpeed })}
              />
              <Slider
                label={COPY.uiJumpPower}
                value={settings.jumpPower}
                min={0.05}
                max={0.3}
                step={0.005}
                format={(value) => value.toFixed(3)}
                onChange={(jumpPower) => updateSettings({ jumpPower })}
              />
              <Slider
                label={COPY.uiTurnRate}
                value={settings.turnRate}
                min={3}
                max={25}
                step={0.5}
                format={(value) => value.toFixed(1)}
                onChange={(turnRate) => updateSettings({ turnRate })}
              />
            </Section>
          )}

          {tab === "display" && (
            <>
              <Section title={COPY.uiQuality}>
                <Segmented<Quality>
                  label={COPY.uiRenderResolution}
                  value={settings.quality}
                  options={[
                    { value: "low", label: COPY.uiLow },
                    { value: "balanced", label: COPY.uiBalanced },
                    { value: "high", label: COPY.uiHigh },
                  ]}
                  onChange={(quality) => updateSettings({ quality })}
                />
                <p className="pb-2 text-xs text-white/45">
                  {COPY.uiLowerThisFirstIfTheFrame}{" "}
                </p>
                <Segmented<string>
                  label={COPY.uiFrameRateCap}
                  value={String(settings.frameLimit)}
                  options={[
                    { value: "30", label: COPY.ui30Fps },
                    { value: "60", label: COPY.ui60Fps },
                    { value: "0", label: COPY.uiUncapped },
                  ]}
                  onChange={(value) =>
                    updateSettings({ frameLimit: Number(value) as FrameLimit })
                  }
                />
                <p className="pb-2 text-xs text-white/45">
                  {COPY.uiCappingTheFrameRateIsThe}{" "}
                </p>
                <Toggle
                  label={COPY.uiStarfieldBackground}
                  value={settings.showBackground}
                  onChange={(showBackground) =>
                    updateSettings({ showBackground })
                  }
                />
                <Slider
                  label={COPY.uiBrightness}
                  value={settings.sceneBrightness}
                  min={0}
                  max={2.5}
                  step={0.1}
                  format={(value) => `${value.toFixed(1)}×`}
                  onChange={(sceneBrightness) =>
                    updateSettings({ sceneBrightness })
                  }
                />
                <Slider
                  label={COPY.uiGrassDensity}
                  value={settings.grassDensity}
                  min={0}
                  max={1.5}
                  step={0.1}
                  format={percent}
                  onChange={(grassDensity) => updateSettings({ grassDensity })}
                />
              </Section>

              <Section title={COPY.uiAudio}>
                <Toggle
                  label={COPY.uiMuteEverything}
                  value={settings.muted}
                  onChange={(muted) => updateSettings({ muted })}
                />
                <Slider
                  label={COPY.uiVolume}
                  value={settings.masterVolume}
                  min={0}
                  max={1}
                  step={0.05}
                  format={percent}
                  onChange={(masterVolume) =>
                    updateSettings({ masterVolume, muted: false })
                  }
                />
                <p className="pb-2 text-xs text-white/45">
                  {COPY.uiDrivesTheFountainAposSRunning}{" "}
                </p>
              </Section>

              <Section title={COPY.uiAnimations}>
                <p className="pb-2 text-xs text-white/45">
                  {COPY.uiTheWheelHoldsTheEightQuick}{" "}
                </p>
                <div className="grid grid-cols-4 gap-2 pb-3">
                  {EMOTES.map(({ action, label, icon }) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => {
                        press();
                        startEmote();
                        setAnimation(action);
                      }}
                      className="flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-1.5 text-[10px] text-white/75 transition-colors hover:border-emerald-300/60 hover:bg-emerald-400/10"
                    >
                      <Image
                        src={icon}
                        alt=""
                        width={128}
                        height={128}
                        unoptimized
                        className="h-10 w-10 rounded-full"
                      />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {EXTRA_EMOTES.map(({ action, label }) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => {
                        press();
                        startEmote();
                        setAnimation(action);
                      }}
                      className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-left text-xs text-white/80 transition-colors hover:border-emerald-300/60 hover:bg-emerald-400/10"
                    >
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </Section>
            </>
          )}

          {tab === "keys" && (
            <>
              {/* A phone has no keys to bind, so the same tab carries the
                  things a thumb actually cares about. */}
              <Section title={COPY.uiTouchControls}>
                <Slider
                  label={COPY.uiButtonSize}
                  value={settings.hudScale}
                  min={0.75}
                  max={1.4}
                  step={0.05}
                  format={percent}
                  onChange={(hudScale) => updateSettings({ hudScale })}
                />
                <Slider
                  label={COPY.uiStickSize}
                  value={settings.stickScale}
                  min={0.7}
                  max={1.5}
                  step={0.05}
                  format={percent}
                  onChange={(stickScale) => updateSettings({ stickScale })}
                />
                <Toggle
                  label={COPY.uiLeftHandedLayout}
                  hint={COPY.uiStickOnTheRightActionsOn}
                  value={settings.mirrorHud}
                  onChange={(mirrorHud) => updateSettings({ mirrorHud })}
                />
                <Toggle
                  label={COPY.uiFloatingStick}
                  hint={COPY.uiTheStickReSeatsWhereverYour}
                  value={settings.floatingStick}
                  onChange={(floatingStick) =>
                    updateSettings({ floatingStick })
                  }
                />
                <Toggle
                  label={COPY.uiFullTiltRuns}
                  hint={COPY.uiPushingTheStickToTheRim}
                  value={settings.stickFullTiltRuns}
                  onChange={(stickFullTiltRuns) =>
                    updateSettings({ stickFullTiltRuns })
                  }
                />
                <Slider
                  label={COPY.uiLookSensitivity}
                  value={settings.lookSensitivity}
                  min={0.3}
                  max={3}
                  step={0.05}
                  format={(value) => `${value.toFixed(2)}×`}
                  onChange={(lookSensitivity) =>
                    updateSettings({ lookSensitivity })
                  }
                />
              </Section>

              <Section title={COPY.uiKeyBindings}>
                <p className="pb-2 text-xs text-white/45">
                  {isTouch
                    ? COPY.uiTheseApplyWhenAKeyboardIs
                    : COPY.uiPressThenAnyKeyToAdd}
                </p>

                {CONTROL_LABELS.map(({ name, label }) => (
                  <KeyBindingRow
                    key={name}
                    name={name}
                    label={label}
                    keys={settings.bindings[name]}
                    capturing={capturing === name}
                    onStartCapture={setCapturing}
                    onRemove={(control, key) =>
                      setBinding(
                        control,
                        settings.bindings[control].filter(
                          (item) => item !== key,
                        ),
                      )
                    }
                  />
                ))}
              </Section>
            </>
          )}

          {tab === "session" && (
            <Section title={COPY.uiThisSession}>
              {isFullscreenSupported() ? (
                <Toggle
                  label={COPY.uiFullscreen}
                  hint={COPY.uiAlsoLocksAPhoneToLandscape}
                  value={isFullscreen}
                  onChange={toggleFullscreen}
                />
              ) : (
                <p className="py-2 text-xs text-white/45">
                  {COPY.uiThisBrowserDoesNotExposeThe}{" "}
                </p>
              )}

              <DangerButton
                label={COPY.uiShowTheControlGuide}
                onPress={() => setOverlay("guide")}
              />

              {exploring && (
                <DangerButton
                  label={COPY.uiExitToOrbitView}
                  onPress={() => {
                    close();
                    stopExploring();
                  }}
                />
              )}

              <DangerButton
                label={COPY.uiResetAllSettings}
                onPress={() => {
                  resetSettings();
                  setCapturing(null);
                }}
              />
            </Section>
          )}
        </div>
      </aside>
    </div>
  );
};

export default SettingsPanel;
