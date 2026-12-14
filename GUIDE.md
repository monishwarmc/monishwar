# Monishwar’s portfolio · V9

**Keep the downloaded ZIP private.** It includes an encrypted voice profile and its local unlock key. Do not share the ZIP or the .private folder. Only publish the app from the project folder with the included ignore files intact.

## Run on Fedora

Extract the folder separately and run these commands inside portfolio with Node 24 and pnpm.

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.local
pnpm dev
```

## Choose an AI provider

Put the chosen settings in .env.local, save and restart pnpm dev. Never prefix a key with NEXT_PUBLIC_. Never commit .env.local. The example contains no keys.

### Groq on Vercel or Fedora

Create a key at [Groq Console](https://console.groq.com/keys). Check your [project limits](https://console.groq.com/docs/rate-limits) before going public. Add the two variables below locally or in Vercel project settings and redeploy after a Vercel change.

```dotenv
GUIDE_PROVIDER=groq
GROQ_API_KEYS='["your_first_key","your_backup_key"]'
```

Use only keys you control. One entry is enough. Existing GROQ_API_KEY and GEMINI_API_KEY variables still work as a final entry. GEMINI_API_KEYS accepts the same JSON array format. Each list is deduplicated. Invalid, forbidden or rate-limited credentials temporarily drop out of the list for this server instance. A provider-wide limit may still affect all your keys. A malformed request or service outage does not trigger a loop through the whole list. With GUIDE_PROVIDER=auto the Google list runs first and Groq is the secondary provider.

In Vercel enter a raw JSON array without the outer single quotes. Keep credentials in server environment variables. Redeploy after changes. Never paste API keys into chat or a public repository.

The default is openai/gpt-oss-20b. Override GROQ_MODEL only if needed. This mode skips Google even if its old key is still present.

### Ollama on your Fedora laptop

Install [Ollama](https://ollama.com/download/linux) and make sure its local service is running. Run the following in a terminal.

```sh
ollama pull qwen3:1.7b
```

Set GUIDE_PROVIDER=ollama in .env.local. The model runs on the same machine as the Next.js server, using the local Ollama service on port 11434. No API key is needed. A public Vercel server cannot access the Ollama service on your laptop through localhost.

### Gemini or automatic fallback

For Google alone set GUIDE_PROVIDER=gemini and GEMINI_API_KEY. Remove stale GEMMA_MODEL and GEMMA_API_KEY settings. For automatic failover set GUIDE_PROVIDER=auto and supply both Google and Groq keys. Auto tries Google first if configured, then Groq. Questions, the eight most recent conversation lines and portfolio facts can be sent to both providers in auto mode. If neither responds the local tour supplies prerecorded answers.

The Google request uses gemini-3.1-flash-lite by default. The server tries a delayed retry on transient errors, then a backup model. A 400 does not repeat the rejected request. Check the server terminal for API_KEY_INVALID, FAILED_PRECONDITION or INVALID_ARGUMENT. Check the key and restrictions, project eligibility or model compatibility respectively. An HTTP 200 from /api/guide can still be a local tour reply.

### Verify generation

With the site running, open another terminal in the project folder and run the following, adjusting the port if necessary.

```sh
node scripts/check-ai.mjs 3000
```

This sends one open question to the local app and can consume provider quota. It reports the provider and exits unsuccessfully for local narration. For simulated tests with no external calls use node scripts/test-guide.cjs.

## Monishwar’s voice

Local speech is ready after extraction. Keep NEXT_PUBLIC_POCKET_VOICE=0. Leave PORTFOLIO_VOICE_KEY empty on your own machine. The server reads .private/voice.key and decrypts server-voice/profile.enc. No voice file picker or separate speech API is required. The 17 tour clips play directly. New English AI answers stream as 24 kHz audio from /api/voice. The first segment takes time to generate. Stop or send a new message to interrupt. Audio level controls mouth opening, so this is approximate lip movement. Select Face me at an exhibit for a close-up and Exhibit to return.

For Vercel, copy only the 64 hexadecimal characters inside .private/voice.key into a sensitive server variable named PORTFOLIO_VOICE_KEY. Do not use a public prefix. Keep server-voice/profile.enc, server-voice/engine.cjs and public/pocket in the project. Leave .private out of Git and the deployment. Deploy the Node.js app with pnpm build. A static export cannot run the speech worker. Never place the private voice profile in public. If upgrading an old deployment remove any public/pocket/profile.bin.

The voice endpoint checks a short-lived signature tied to the exact answer. Public audio can still be recorded. The server allows two concurrent speech workers per instance. Long answers or CPU limits can interrupt speech. Check deployment usage and set appropriate request limits before sharing widely. The microphone may use the browser's online recognition service. Speech is synthetic. Model attribution is in public/pocket/CREDITS.txt.

Run node scripts/test-voice.cjs to test local voice generation without credentials for a chat provider. To test the entire pipeline with the server running and a configured provider, run node scripts/check-ai.mjs 3000 --voice. The test prints the reply source and audio duration.

## Explore

Use E or the nearby touch prompt to inspect any of the seven exhibits. Exit view or Esc returns to walking. The Ship button returns to the opening orbit. The card moves below the scene on narrow screens. Drag on the scene to orbit, then zoom with the wheel or a pinch. Use Reset view for a fresh start. At Projects the avatar sits on the sofa. Choose See seat for a side view. In Project Theater, use Next and Prev for the six demos. The projector beam follows the live iframe state. Some hosts block embedding or cross-origin scrolling. Open the site from the card, or install scripts/project-scroll.js with the correct origin in a project you control.

In Project Theater, click or scroll inside the live website. Drag outside it to orbit, or use the two rotation buttons on the card. Use + and − to zoom. No mode switch is required. Use Exit view if the embedded site has keyboard focus.

At the About TV, select Profile, Education or Work. Find the Island Guide between the phone and the TV, on top of the illuminated pillar.

At the museum, press E and select Walk inside or walk between the central columns with WASD. Steer to interrupt automatic walking. Tap any print to enlarge it and use the arrow keys to browse. The central frame features the selected work. The two side frames show the previous and next works. Use the wall controls to rotate through all 17. The gallery opens directly onto the lawn. The two timelines have separate destination points.

## Ask the avatar to move

Open **Talk to me** and use a direct request such as “Take me to the fountain,” “Walk to the certificate museum,” or “Show me Project Theater.” The portfolio matches known destination names in the browser and starts the walking route. This movement does not depend on an AI provider. The fountain stop is on the path beside the basin. The avatar knows the fountain location and description even when local narration is handling the answer.

The AI prompt receives the portfolio facts from `app/constants/portfolio.constants.ts`, including projects, skills, education, experience, certificates, and timeline stories, plus the island destination list. It answers from those facts and the recent conversation. To teach it a new portfolio fact, update the matching constant or the island facts in `app/api/guide/route.ts`, and add the spoken local fallback to `NARRATION` if needed. To make a new place walkable, add its position to `sites` and a matching command to `intent` in `app/components/world/visit.ts`, then test the route.

Afterglow is a locally synthesized loop that starts on entry and softens during speech. Use the music button to pause or resume. To substitute a track you have distribution rights for, place it under public/audio with a new filename and update RADIO.track in app/constants/portfolio.constants.ts. No external video player is required.

## Editing

Use app/constants/portfolio.constants.ts for your public information, links, portrait, project order, skills, certificates, CHAPTERS, STATION_NAMES, TREE_WORDS, RADIO, NARRATION and COPY. Change the visible text values, preserving identifiers and URL schemes. Main navigation and intent recognition use English. The model prompt, intent matching, logs, developer utilities and third-party text are separate.

NARRATION is the tour script. app/constants/narration.json records which lines already have matching MP3s. Changed lines use live synthesis when available. To record replacements, use scripts/record.html and node scripts/install-recordings.mjs with your recordings folder. Keep the project order aligned with public/posters/shot0.jpg through shot5.jpg and the corresponding narration. Icon sources include Simple Icons. Verify rights for institutional photos and certificate details before publication. SKCET campus and JSW works images were sourced from https://skcet.ac.in/ and https://www.jswsteel.in/facility/vijayanagar-works.

World placement is in app/constants/world.constants.ts. Update the matching obstacles in world/visit.ts and physics/WorldColliders.tsx if you move structures. Inspect.tsx controls the side cards, FollowCamera.tsx handles framing, Pavilion.tsx contains the gallery wings, hall and gardens. The avatar's idle clip is stabilized in memory in Monishwar.tsx.

## Diagnostics

Look in the server terminal for [Guide]. Browser console messages identify local fallback causes, source in development, and voice worker errors. No key is logged. Check an open-ended question such as “How did your mechanical background affect the design of LinkBin?” Fixed section commands use local narration intentionally. For a production build use pnpm exec next build --webpack and pnpm start.
