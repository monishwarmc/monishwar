# Monishwar M C &nbsp; / &nbsp; The floating portfolio

**[Enter the island](#first-launch) · [Explore the demos](#project-theater) · [See the controls](#controls) · [Customize the world](#workshop)**

I studied mechanical engineering and work at JSW Steel. On this island I bring together the two sides of my work, from machinery on the plant floor to the AI tools and interactive experiences I build in software.

## Project Theater

Select a screenshot to open a live project. Inside the theater, the six numbered consoles switch the projection.

<table>
<tr>
<td width="33%"><a href="https://health-copilot-rouge.vercel.app"><img width="100%" src="public/posters/shot0.jpg" alt="Health Copilot"><br>01 &nbsp; Health Copilot</a></td>
<td width="33%"><a href="https://link-bin-pi.vercel.app"><img width="100%" src="public/posters/shot1.jpg" alt="LinkBin"><br>02 &nbsp; LinkBin</a></td>
<td width="33%"><a href="https://rubik-s-cube-one.vercel.app"><img width="100%" src="public/posters/shot2.jpg" alt="Rubik’s Cube"><br>03 &nbsp; Rubik’s Cube</a></td>
</tr>
<tr>
<td><a href="https://signature-id-q69x.vercel.app"><img width="100%" src="public/posters/shot3.jpg" alt="Signature ID"><br>04 &nbsp; Signature ID</a></td>
<td><a href="https://monishwarmc.github.io/Actor-classifier/"><img width="100%" src="public/posters/shot4.jpg" alt="Actor Classifier"><br>05 &nbsp; Actor Classifier</a></td>
<td><a href="https://monishwarmc.github.io/ML-projects"><img width="100%" src="public/posters/shot5.jpg" alt="Machine learning projects"><br>06 &nbsp; ML Projects</a></td>
</tr>
</table>

## First launch

Keep this ZIP and .private/voice.key private. See [voice and deployment setup](GUIDE.md) before publishing.

Use Node 24 and pnpm. Start in the directory containing package.json.

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.local
pnpm dev
```

Open [localhost](http://localhost:3000), choose **Step inside** and look for the Island Guide above the illuminated pillar. The recorded tour works without an API key.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Explore | WASD | Left stick |
| Inspect an exhibit | E | Nearby prompt |
| Orbit | Drag across the scene | Swipe the scene |
| Zoom | Scroll wheel or +/− | Pinch or +/− |
| Return to the front | Reset view | Reset view |
| Resume walking | Esc or Exit view | Exit view or × |
| Return to the opening scene | Ship | Ship |

The web page on the projection screen handles its own scrolling. Start a camera gesture outside it. Use **See seat** to view the presenter from the side.

## Seven stops

<details open>
<summary><strong>01 – 03 &nbsp; Portrait, education and experience</strong></summary>

Select a channel on the Android TV to read my story. Two animated timelines mark the campus and the steelworks.

<p><img src="public/monishwar.webp" height="108" alt="Monishwar"> <img src="public/posters/CampusTour.jpg" height="108" alt="SKCET campus"> <img src="public/posters/plant.jpg" height="108" alt="JSW Steel works"></p>

</details>
<details>
<summary><strong>04 – 05 &nbsp; Project Theater and museum</strong></summary>

Select a demo on stage or browse the [project wall](#project-theater). Walk under the vaulted museum entrance and select a print for a closer look. The center work and its two neighbors rotate through the collection with Previous and Next.

</details>
<details>
<summary><strong>06 – 07 &nbsp; Skill Tree and contact phone</strong></summary>

Tap a fruit, browse a branch or open a related certificate. At the giant phone, tap a channel to start a call, compose an email or visit my social profiles.

</details>

## Workshop

| Edit | Source |
| --- | --- |
| Profile, speech, captions, projects and soundtrack | [Portfolio content](app/constants/portfolio.constants.ts) |
| Exhibit positions and scale | [World settings](app/constants/world.constants.ts) |
| Camera and seat | [Orbit](app/components/scene/FollowCamera.tsx) · [Character](app/components/scene/CharacterController.tsx) |
| Architecture | [Museum](app/components/world/props/Pavilion.tsx) · [Hall](app/components/world/props/Theater.tsx) |
| Interactive props | [Camera and phone](app/components/world/props/AboutHologram.tsx) · [Tree](app/components/world/props/SkillTree.tsx) |
| Music | [Play Afterglow](public/audio/afterglow.mp3) · [Synthesizer](scripts/afterglow.py) |
| Groq, Ollama, Gemini, Pocket voice and deployment | [Setup guide](GUIDE.md) |

[Back to the island](#first-launch)
