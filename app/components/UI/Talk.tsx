"use client";
import { COPY } from "../../constants/portfolio.constants";

import { useEffect, useRef, useState } from "react";
import { useSession } from "../contexts/SessionContext";
import { useMonishwar } from "../contexts/MonishwarContext";
import { clearEmote, startEmote } from "../controls/emoteState";
import { useSettings } from "../settings/settings";
import { NARRATION as narration } from "../../constants/portfolio.constants";
import recordedLines from "../../constants/narration.json";
import custom from "../../constants/recordings.json";
import { speakLocal, profileReady, loadProfile } from "../audio/pocket";
import { speakReply } from "../audio/stream";
import { resumeAudio } from "../audio/listener";
import { voice } from "../audio/voice";
import {
  intent,
  visit,
  useVisit,
  walkTo,
  cancelVisit,
  selectProject,
} from "../world/visit";
import { PROJECTS } from "../../constants/portfolio.constants";
import { showCertificate } from "../world/certificates";

type Mic = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
};
type Browser = Window & {
  SpeechRecognition?: new () => Mic;
  webkitSpeechRecognition?: new () => Mic;
};
const chip =
  "shrink-0 rounded-full border border-white/20 px-3 py-1.5 text-xs hover:bg-white/15 disabled:opacity-40";
export default function Talk() {
  const { setOverlay } = useSession();
  const { setAnimation } = useMonishwar();
  const { muted, masterVolume } = useSettings();
  const tour = useVisit();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(narration.welcome as string);
  const [busy, setBusy] = useState(false);
  const [autoSend, setAutoSend] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [compact, setCompact] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    voice.portrait = portrait;
    return () => {
      voice.portrait = false;
    };
  }, [portrait]);
  const history = useRef<string[]>([]);
  const request = useRef<AbortController | null>(null);
  const mic = useRef<Mic | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const seq = useRef(0);
  const last = useRef({ q: "hello", ticket: "" });
  const [serverVoice, setServerVoice] = useState<boolean | null>(null);
  const turn = useRef(0);
  const cancelSpeech = useRef<(() => void) | null>(null);
  const [generating, setGenerating] = useState(false);
  const [local, setLocal] = useState(profileReady);
  const live = local || process.env.NEXT_PUBLIC_POCKET_VOICE === "1";
  const audioOK = !muted && masterVolume > 0;
  useEffect(() => {
    voice.listening = listening;
    voice.thinking = busy || generating;
    return () => {
      voice.listening = false;
      voice.thinking = false;
    };
  }, [listening, busy, generating]);
  function stop() {
    seq.current++;
    cancelSpeech.current?.();
    cancelSpeech.current = null;
    setGenerating(false);
    voice.speaking = false;
    player.current?.pause();
    player.current = null;

    setSpeaking(false);
  }
  useEffect(() => {
    return () => {
      request.current?.abort();
      mic.current?.abort();
      mic.current = null;
      cancelVisit();
      seq.current = -1;
      cancelSpeech.current?.();
      player.current?.pause();
      voice.speaking = false;
    };
  }, []);
  function reactTo(question: string, text: string) {
    if (visit().phase === "walking") return;
    startEmote();
    const q = question.toLowerCase();
    const cue = q + " " + text.toLowerCase();
    setAnimation(
      /^(hi|hey|hello)\b|who are you|introduce yourself/.test(q)
        ? "waving_hand_gesture(hello)"
        : /thank|bye|see you/.test(q)
          ? "saluting_hand_gesture"
          : /award|won|hackathon/.test(cue)
            ? "fist_pumping_hand-gesture"
            : /show|look|demo|over here/.test(cue) && visit().site
              ? "showing_the_background-hand_gesture"
              : turn.current % 2
                ? "Acknowledging"
                : "Agreeing",
    );
  }
  function read(text: string, useFiles = true) {
    stop();
    if (!audioOK) {
      setNote("Sound is muted. Enable sound and press Replay.");
      return;
    }
    if (note.startsWith("Speech stopped")) setNote("");
    resumeAudio();
    const serial = seq.current;
    function begin() {
      if (serial !== seq.current) return;
      voice.speaking = true;
      setSpeaking(true);
      voice.beat = performance.now();
      reactTo(last.current.q, text);
    }
    function finish() {
      if (serial === seq.current) {
        voice.speaking = false;
        setSpeaking(false);
      }
    }
    const key = Object.entries(narration).find(
      ([, line]) => line === text,
    )?.[0];
    const matches =
      key && recordedLines[key as keyof typeof recordedLines] === text;
    const recorded = key ? (custom as Record<string, string>)[key] : null;
    const path = recorded
      ? "/voice/" + recorded
      : matches
        ? "/voice/" + key + ".mp3"
        : null;
    if (useFiles && !path && last.current.ticket) {
      setGenerating(true);
      const failed = () => {
        if (serial !== seq.current) return;
        setGenerating(false);
        voice.speaking = false;
        setSpeaking(false);
        setNote("Speech stopped. Press Replay to try again.");
      };
      try {
        cancelSpeech.current = speakReply(
          text,
          last.current.ticket,
          masterVolume,
          () => {
            if (serial !== seq.current) return;
            setGenerating(false);
            begin();
          },
          finish,
          failed,
        );
      } catch {
        failed();
      }
      return;
    }
    if (useFiles && !path && live && /^[ -~\s‘’“”–—…]+$/.test(text)) {
      setGenerating(true);
      const fallback = () => {
        if (serial === seq.current) {
          setNote(COPY.uiVoiceGenerationPaused);
          read(text, false);
        }
      };
      try {
        cancelSpeech.current = speakLocal(
          text,
          masterVolume,
          () => {
            if (serial === seq.current) {
              setGenerating(false);
              begin();
            }
          },
          finish,
          fallback,
        );
      } catch {
        fallback();
      }
      return;
    }
    if (useFiles && path) {
      const a = new Audio(path);
      player.current = a;
      a.volume = masterVolume;
      a.onplaying = begin;
      a.onended = finish;
      a.play().catch(() => {
        if (serial === seq.current) read(text, false);
      });
      return;
    }
    setNote(COPY.uiTextReplyMonishwarSLiveVoice);
  }
  function listen() {
    if (listening) {
      if (mic.current) mic.current.onresult = () => {};
      mic.current?.abort();
      return;
    }
    resumeAudio();
    stop();
    setNote("");
    const w = window as Browser,
      R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) {
      setNote(COPY.uiMicUnavailableTypeAQuestionInstead);
      return;
    }
    try {
      const m = new R();
      mic.current = m;
      m.lang = "en-IN";
      m.onresult = (e) => {
        if (mic.current !== m) return;
        const text = e.results[0][0].transcript.slice(0, 400);
        if (autoSend) void ask(text);
        else setQuestion(text);
      };
      m.onerror = () => setNote(COPY.uiCheckMicAccessOrTypeA);
      m.onend = () => setListening(false);
      m.start();
      setListening(true);
    } catch {
      setNote(COPY.uiMicUnavailableYouCanStillType);
    }
  }
  function interrupt() {
    request.current?.abort();
    stop();
    clearEmote();
    if (visit().phase === "walking") cancelVisit();
    setBusy(false);
  }
  async function ask(q: string) {
    if (!q.trim() || listening) return;
    resumeAudio();
    interrupt();
    setBusy(true);
    setNote("");
    setQuestion("");
    const controller = new AbortController();
    request.current = controller;
    const { site, index } = intent(q);
    if (site && (site !== visit().site || site === "projects"))
      setPortrait(false);
    if (site === "projects") selectProject(index);
    if (site === "certificates") showCertificate(0);
    const travel =
      site && (visit().site !== site || visit().phase === "blocked")
        ? walkTo(site)
        : Promise.resolve(true);
    const project =
      site === "projects" ||
      (!site &&
        visit().site === "projects" &&
        /it|this|that|how|why|tech/i.test(q))
        ? index
        : undefined;
    try {
      const response = fetch("/api/guide", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          history: history.current,
          project,
        }),
      }).then(async (res) => {
        if (!res.ok) throw Error();
        return {
          ...(await res.json()),
          ticket: res.headers.get("X-Voice-Ticket") || "",
        };
      });
      const [ok, data] = await Promise.all([travel, response]);
      if (controller.signal.aborted) return;
      if (!ok) setNote(COPY.uiThePathIsBlockedCloseTo);
      history.current = [
        ...history.current,
        "Visitor: " + q,
        "Monishwar: " + data.answer,
      ].slice(-8);
      if (data.reason) console.warn("[Guide]", data.reason);
      else if (process.env.NODE_ENV === "development")
        console.info("[Guide]", data.source);
      setAnswer(data.answer);
      turn.current++;
      last.current = { q, ticket: data.ticket };
      if (data.source !== "Local tour") setServerVoice(!!data.ticket);
      // React as soon as the answer appears, even during a slow voice cold start.
      if (!audioOK || !data.ticket) reactTo(q, data.answer);
      else {
        startEmote();
        setAnimation("Agreeing");
      }
      read(data.answer);
    } catch {
      if (!controller.signal.aborted) {
        cancelVisit();
        setNote(COPY.uiCouldnTReachTheServerTry);
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const project = tour.site === "projects" ? PROJECTS[tour.index] : null;
  return (
    <section
      role="dialog"
      aria-label={COPY.uiAskMonishwar}
      data-scrollable
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") setOverlay("none");
      }}
      className="pointer-events-auto ui-panel absolute bottom-3 right-3 z-50 w-[calc(100%-1.5rem)] max-h-[42dvh] landscape:max-h-[92dvh] landscape:w-[min(36vw,380px)] overflow-auto rounded-3xl border border-teal-200/30 bg-[#071624]/95 p-4 text-white shadow-2xl"
    >
      <header className="flex items-center gap-1 text-xs">
        <strong className="mr-auto text-emerald-200">
          {tour.phase === "walking"
            ? COPY.uiOnMyWay
            : busy
              ? COPY.uiThinking
              : listening
                ? COPY.uiListening
                : generating
                  ? COPY.uiPreparingVoice
                  : speaking
                    ? COPY.uiSpeaking
                    : "Monishwar"}
        </strong>
        {tour.phase === "here" && (
          <button className={chip} onClick={() => setPortrait(!portrait)}>
            {portrait ? "Exhibit" : "Face me"}
          </button>
        )}
        <button className={chip} onClick={() => setCompact(!compact)}>
          {compact ? COPY.uiExpand : COPY.uiHide}
        </button>
        <button className={chip} onClick={() => setOverlay("none")}>
          {COPY.uiClose}{" "}
        </button>
      </header>
      {!compact && (
        <>
          <p
            aria-live="polite"
            className="my-3 text-sm leading-relaxed select-text"
          >
            {tour.phase === "walking" ? COPY.uiFollowMeILlShowYou : answer}
          </p>
          {project && (
            <div className="mb-2 flex flex-wrap items-center gap-1">
              <button className={chip} onClick={() => ask("Previous project")}>
                {COPY.uiPrev2}{" "}
              </button>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center text-xs text-amber-200"
              >
                {project.name} ↗
              </a>
              <button className={chip} onClick={() => ask("Next project")}>
                {COPY.uiNext}{" "}
              </button>
            </div>
          )}
          <div className="flex flex-wrap gap-1">
            {[
              COPY.uiWhoAreYou,
              COPY.uiProjects,
              COPY.uiSkills,
              COPY.uiEducation,
              COPY.uiExperience,
              COPY.uiCertificates,
              COPY.uiContact,
            ].map((t) => (
              <button
                className={chip}
                key={t}
                disabled={listening}
                onClick={() => ask(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <form
            className="my-3 flex gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              void ask(question);
            }}
          >
            <input
              aria-label={COPY.uiQuestion}
              className="min-w-0 flex-1 rounded-xl bg-white/10 p-2 select-text"
              placeholder={COPY.uiAskMeAnything}
              value={question}
              maxLength={400}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button
              className="rounded-xl bg-emerald-200 px-3 text-sm font-semibold text-slate-950 disabled:opacity-50"
              disabled={!question.trim() || listening}
            >
              {COPY.uiSend}{" "}
            </button>
          </form>
          <div className="flex gap-1">
            <button className={chip} onClick={listen} disabled={busy}>
              {listening ? COPY.uiCancel : COPY.uiMic}
            </button>
            <button
              className={chip}
              disabled={listening || (!audioOK && !busy)}
              onClick={() =>
                busy || generating || speaking ? interrupt() : read(answer)
              }
            >
              {busy || generating || speaking ? COPY.uiStop : COPY.uiReplay}
            </button>
            <span className="self-center text-xs text-teal-200">
              {live || serverVoice
                ? COPY.uiMonishwarAiVoice
                : COPY.uiMonishwarTourAudio}
            </span>
          </div>
          {!live &&
            serverVoice === false &&
            process.env.NODE_ENV === "development" && (
              <label className="mt-2 block cursor-pointer text-xs text-teal-200">
                {COPY.uiLoadVoice}
                <input
                  className="hidden"
                  type="file"
                  accept=".bin"
                  onChange={async (e) => {
                    const f = e.currentTarget.files?.[0];
                    if (!f) return;
                    try {
                      await loadProfile(f);
                      setLocal(true);
                      setNote(COPY.uiVoiceReady);
                    } catch {
                      setNote(COPY.uiWrongVoice);
                    }
                  }}
                />
              </label>
            )}
          <label className="mt-2 flex gap-2 text-xs text-teal-100">
            <input
              type="checkbox"
              checked={autoSend}
              onChange={(e) => setAutoSend(e.target.checked)}
              disabled={listening}
            />
            {COPY.uiSendAfterISpeak}{" "}
          </label>
          <p className="mt-2 text-[11px] text-slate-300">
            {note && <span className="block text-amber-200">{note}</span>}
            {COPY.uiDisclosure}
          </p>
        </>
      )}
    </section>
  );
}
