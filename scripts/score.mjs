// Original 48-second loop. Render with node scripts/score.mjs | ffmpeg -f f32le -ar 32000 -ac 2 -i - -b:a 128k public/audio/starlight.mp3
const rate = 32000,
  length = rate * 48,
  out = new Float32Array(length * 2);
const wave = (x) => Math.sin(2 * Math.PI * x);
function play(midi, start, seconds, level, pan, soft = false) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  for (let i = 0; i < seconds * rate; i++) {
    const t = i / rate;
    const env = soft
      ? Math.sin((Math.PI * t) / seconds) ** 2
      : Math.min(t * 80, 1) * Math.exp(-2 * t) * (1 - t / seconds);
    const note =
      level *
      env *
      (wave(t * f) + 0.14 * wave(2.001 * t * f) + 0.09 * wave(3 * t * f));
    const k = 2 * ((Math.round(start * rate) + i) % length);
    out[k] += note * (1 - pan);
    out[k + 1] += note * pan;
  }
}
const chords = [
  [38, 50, 57, 61, 64],
  [35, 50, 54, 57, 62],
  [31, 47, 54, 57, 62],
  [33, 49, 52, 59, 64],
  [38, 45, 54, 61, 66],
  [42, 49, 57, 61, 64],
  [31, 50, 54, 59, 62],
  [33, 52, 57, 59, 64],
];
chords.forEach((chord, i) => {
  chord.forEach((n, j) =>
    play(n, 6 * i - 0.0, 8.5, j ? 0.07 : 0.16, j % 2 ? 0.31 : 0.69, true),
  );
  const melody = [
    [1, 3, 4, 2, 3],
    [2, 4, 3, 1, 2],
    [3, 2, 1, 4, 2],
  ][i % 3];
  melody.forEach((k, j) => {
    const at = i * 6 + [0.75, 1.875, 2.25, 3.75, 4.875][j];
    play(chord[k] + 12, at, 2.8, 0.105, 0.3 + 0.4 * (j % 2));
    play(chord[k] + 12, at + 0.56, 2.8, 0.025, 0.7 - 0.4 * (j % 2));
  });
});
process.stdout.write(Buffer.from(out.buffer));
