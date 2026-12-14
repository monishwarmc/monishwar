// Run from the project root only on a machine you control.
import { readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
const source = process.argv[2],
  target = "public/pocket/profile.bin";
const file = ".env.local";
let env = readFileSync(existsSync(file) ? file : ".env.example", "utf8");
if (source === "--off") {
  rmSync(target, { force: true });
} else {
  if (!source)
    throw Error("Provide the path to Monishwar-Private-Voice.bin or --off");
  const data = readFileSync(source);
  if (
    createHash("sha256").update(data).digest("hex") !==
    "0c189d82070068bd300baa06a62af4deba468a0c305618c425701742032a63e7"
  )
    throw Error("Expected the matching private voice profile");
  writeFileSync(target, data);
  console.warn(
    "Your voice profile is now downloadable by anyone who can access your site. Keep this test local.",
  );
}
env = env.replace(/^NEXT_PUBLIC_POCKET_VOICE=.*$/gm, "").trimEnd();
writeFileSync(
  file,
  env + "\nNEXT_PUBLIC_POCKET_VOICE=" + (source === "--off" ? "0" : "1") + "\n",
);
console.log("Restart Next.js or rebuild for the change to take effect.");
