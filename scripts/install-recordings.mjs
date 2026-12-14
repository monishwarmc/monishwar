import fs from "node:fs";
import path from "node:path";
const dir = process.argv[2];
if (!dir) throw Error("Provide the folder containing your narration files.");
const lines = JSON.parse(
  fs.readFileSync("app/constants/narration.json", "utf8"),
);
const manifest = "app/constants/recordings.json";
const mapping = JSON.parse(fs.readFileSync(manifest, "utf8"));
for (const key of Object.keys(lines)) {
  for (const ext of ["webm", "mp4", "wav", "mp3", "ogg"]) {
    const from = path.join(dir, key + "." + ext);
    if (!fs.existsSync(from)) continue;
    const name = "my-" + key + "." + ext;
    fs.copyFileSync(from, path.join("public/voice", name));
    mapping[key] = name;
    console.log("Added", name);
    break;
  }
}
fs.writeFileSync(manifest, JSON.stringify(mapping, null, 2) + "\n");
