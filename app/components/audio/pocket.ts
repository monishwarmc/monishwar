// Schedule sentences as they arrive. Terminate inference on navigation or interruption.
let localProfile: ArrayBuffer | undefined;
export const profileReady = () => !!localProfile;
export async function loadProfile(file: File) {
  if (file.size !== 299008) throw Error("Unexpected voice file size");
  const data = await file.arrayBuffer();
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
  )
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (
    hash !== "0c189d82070068bd300baa06a62af4deba468a0c305618c425701742032a63e7"
  )
    throw Error("Profile mismatch");
  localProfile = data;
}
export function speakLocal(
  text: string,
  volume: number,
  start: () => void,
  finish: () => void,
  failed: () => void,
) {
  const worker = new Worker("/pocket/speak.js");
  let ctx: AudioContext | undefined,
    closed = false,
    started = false,
    end = 0,
    pending = 0,
    done = false;
  let timer: ReturnType<typeof setTimeout>;
  function cancel() {
    closed = true;
    clearTimeout(timer);
    worker.terminate();
    void ctx?.close().catch(() => {});
  }
  function fail() {
    if (closed) return;
    cancel();
    if (started) finish();
    else failed();
  }
  function check() {
    if (!closed && done && !pending) {
      if (!started) return fail();
      cancel();
      finish();
    }
  }
  function reset() {
    clearTimeout(timer);
    timer = setTimeout(fail, 45000);
  }
  reset();
  worker.onerror = (e) => {
    console.warn("[Voice]", e.message);
    fail();
  };
  worker.onmessage = ({ data }) => {
    if (closed) return;
    if (data.error) {
      console.warn("[Voice]", data.error);
      return fail();
    }
    if (data.done) {
      clearTimeout(timer);
      worker.terminate();
      done = true;
      check();
      return;
    }
    try {
      reset();
      ctx ??= new AudioContext();
      if (ctx.state !== "running") {
        void ctx.resume().catch(fail);
        setTimeout(() => {
          if (ctx?.state === "suspended") fail();
        }, 1500);
      }
      const buffer = ctx.createBuffer(1, data.pcm.length, 24000);
      buffer.copyToChannel(data.pcm, 0);
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      gain.gain.value = volume;
      source.buffer = buffer;
      source.connect(gain).connect(ctx.destination);
      pending++;
      source.onended = () => {
        pending--;
        check();
      };
      const when = Math.max(ctx.currentTime, end);
      source.start(when);
      end = when + buffer.duration + 0.13;
      if (!started) {
        started = true;
        start();
      }
    } catch {
      fail();
    }
  };
  worker.postMessage(localProfile ? { text, profile: localProfile } : text);
  return cancel;
}
