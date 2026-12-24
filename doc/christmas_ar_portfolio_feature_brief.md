# Christmas AR Experience — Feature Brief for AI Coding Assistant

## 1. Project context

I already have an existing portfolio website built with **Next.js**. I want to add a new Christmas-themed interactive experience as a feature inside that existing portfolio.

**Important instructions for implementation**
- Work within the existing portfolio project and follow its current structure, conventions, styling system, and package manager.
- Inspect the existing codebase before making changes.
- Do not scaffold a new Next.js application or replace the existing portfolio.
- Avoid changing unrelated portfolio pages or global styles.
- Reuse existing components and dependencies where appropriate.
- Ask before introducing major dependencies or changing the existing architecture.
- Make the feature responsive for desktop and mobile.
- Use TypeScript if the existing project uses it.
- Keep webcam processing client-side; do not upload camera frames to a server.

## 2. Feature concept

Build a playful **Christmas AR Camera & Surprise Box** experience.

Users should be able to:
1. Open a Christmas-themed page in the existing portfolio.
2. Enable their webcam.
3. Choose a Christmas character sticker.
4. See the sticker positioned over their face in real time, like a face filter.
5. Capture a photo with the selected sticker.
6. Open a mystery Christmas gift box to receive a Christmas wish and unlock a character sticker.
7. View their unlocked characters in a sticker collection and use them in the camera.

Suggested landing-page headline:

> A Little Christmas Magic Is Waiting for You!

Suggested primary actions:
- Try Christmas Camera
- Open Your Surprise

## 3. Main features

### Feature A — Christmas AR Camera

- Request webcam permission only after the user chooses to enable the camera.
- Show a clear permission/loading/error state.
- Display the live camera preview.
- Detect face landmarks in real time.
- Render a selected transparent sticker over the user's face.
- Allow users to switch between unlocked characters.
- Include camera controls:
  - Start/stop camera
  - Switch sticker
  - Capture photo
  - Download photo
  - Optionally mirror the preview for a natural selfie experience
- Make the camera usable on mobile devices where browser camera support is available.

Suggested face sticker positions:
- Santa hat: top of forehead/head
- Reindeer antlers: above the head
- Reindeer red nose: nose
- Fairy crown: above forehead
- Fairy wings: around/behind head or shoulders if the design supports it
- Elf hat and ears: head and sides of face
- Snowman carrot nose: nose
- Minion-themed accessories: position according to the selected sticker artwork
- Gingerbread face: face-aligned overlay
- Christmas star: optional floating decoration around the face

Use face landmarks and relative measurements rather than fixed pixel positions so stickers scale with face size and camera resolution. Support face rotation where practical.

### Feature B — Mystery Christmas Surprise Box

Create an interactive mystery gift box.

Suggested interaction:
1. User clicks **Open Your Surprise**.
2. Gift box shakes or bounces.
3. The lid opens with a glow/sparkle animation.
4. Reveal a random Christmas wish.
5. Reveal a character sticker reward.
6. User clicks **Collect Sticker**.
7. Save the unlocked character to their collection.

Reward rules:
- For the portfolio demo, boxes may be opened without a daily limit.
- Avoid duplicate rewards while locked characters remain.
- Once all characters are unlocked, show a completion message or allow duplicate rewards.
- Optionally introduce rarity probabilities, but keep the initial reward system simple and fair.
- Show collection progress, for example `3 / 10 characters collected`.

Example wishes:
- “May your dreams come true this Christmas!”
- “May happiness follow you everywhere!”
- “May a little magic brighten your life!”
- “May your days be full of laughter!”
- “Keep smiling and stay warm!”
- “May peace and love surround you!”

### Feature C — Sticker Collection

- Display all 10 characters.
- Clearly distinguish unlocked and locked characters.
- Show the character name and a short description.
- Show progress such as `3 / 10 collected`.
- Let users select an unlocked character to use in the camera.
- Persist unlocked characters locally using `localStorage` (unless the existing project already has an appropriate persistence solution).
- Handle missing, invalid, or outdated local storage data safely.

## 4. Character collection — 10 characters

The intended collection is:

| # | Character | Sticker concept |
|---|---|---|
| 1 | Santa Claus | Santa hat, beard, moustache |
| 2 | Reindeer | Antlers and red nose |
| 3 | နတ်သမီး (Fairy) | Wings, crown and sparkles |
| 4 | Christmas Elf | Elf hat and pointed ears |
| 5 | Snowman | Carrot nose and winter scarf |
| 6 | Christmas Minion 1 | Yellow cartoon character with Santa-themed accessories |
| 7 | Christmas Minion 2 | Yellow cartoon character with reindeer-themed accessories |
| 8 | Christmas Minion 3 | Yellow cartoon character with elf-themed accessories |
| 9 | Gingerbread Man | Gingerbread face and icing details |
| 10 | Christmas Star | Glowing star and sparkles |

**Asset/copyright note:** Minions are copyrighted characters. For a public portfolio, use properly licensed assets or create original yellow, goggle-wearing cartoon characters that do not copy Minions' distinctive protected designs, unless permission/licensing is available. Do not download or use unlicensed character artwork.

Each character should have its own transparent PNG or WebP sticker asset. Prefer high-resolution assets with clean transparent edges. Keep assets organized and use consistent visual dimensions where practical.

## 5. Recommended technical approach

Use the existing Next.js stack. The following are recommendations, not permission to replace existing project choices.

| Concern | Suggested technology |
|---|---|
| Application | Existing Next.js project |
| Language | TypeScript, if already used |
| Webcam | `navigator.mediaDevices.getUserMedia()` |
| Face tracking | `@mediapipe/tasks-vision` — Face Landmarker |
| Sticker rendering | Canvas API layered over the video |
| UI animation | Existing animation library, or Framer Motion if appropriate |
| Styling | Existing CSS/Tailwind/design system |
| Icons | Existing icon library, or Lucide if already installed |
| Local persistence | `localStorage` |

Possible packages, only if not already installed and compatible:

```bash
npm install @mediapipe/tasks-vision framer-motion lucide-react
```

Do not install duplicate libraries if the project already has equivalent dependencies.

### Webcam and AR implementation notes

- Webcam access requires user permission.
- Production camera access requires HTTPS; localhost is generally allowed for development.
- Put browser-only webcam and MediaPipe logic inside client components/hooks.
- Avoid accessing `window`, `navigator`, or browser APIs during server rendering.
- Load MediaPipe and its model assets in a browser-compatible way.
- Keep the video element and canvas dimensions synchronized.
- Account for device pixel ratio and responsive resizing.
- If the preview is mirrored, ensure the canvas overlay is mirrored consistently.
- Clean up media tracks when the camera stops, the component unmounts, or the user navigates away.
- Handle camera unavailable, permission denied, no face detected, and model-loading errors.
- Prefer local in-browser frame processing. Do not send webcam images to an API.
- Use `canvas.toBlob()` for photo capture/download rather than relying on a large data URL where possible.

## 6. Suggested component and folder structure

Adapt this to the actual existing project structure. Do not force this exact layout if the repository already has conventions.

```text
src/
├── app/
│   └── christmas/
│       ├── page.tsx
│       ├── camera/
│       │   └── page.tsx
│       └── collection/
│           └── page.tsx
├── components/
│   └── christmas/
│       ├── ChristmasHero.tsx
│       ├── ChristmasCamera.tsx
│       ├── CameraControls.tsx
│       ├── CharacterSelector.tsx
│       ├── SurpriseBox.tsx
│       ├── RewardReveal.tsx
│       ├── StickerCollection.tsx
│       └── ChristmasSnow.tsx
├── hooks/
│   ├── useWebcam.ts
│   ├── useFaceLandmarker.ts
│   └── useStickerTracking.ts
├── data/
│   ├── characters.ts
│   └── christmas-wishes.ts
├── types/
│   └── christmas.ts
└── public/
    └── christmas/
        ├── stickers/
        │   ├── santa/
        │   ├── reindeer/
        │   ├── fairy/
        │   ├── elf/
        │   ├── snowman/
        │   ├── minion-1/
        │   ├── minion-2/
        │   ├── minion-3/
        │   ├── gingerbread/
        │   └── star/
        ├── sounds/
        └── animations/
```

## 7. Visual direction

Use a cozy, playful Christmas aesthetic:
- Deep/dark green background
- Christmas red and warm gold accents
- Snowfall and subtle festive lights
- Glowing gift box and sparkles
- Rounded cards and friendly character illustrations
- Clear, accessible buttons and readable text
- Responsive layout for desktop and mobile

The camera should be the main attraction, not a small secondary widget.

Suggested landing-page sections:
1. Hero with the headline and CTA buttons
2. Christmas camera preview / entry point
3. Mystery surprise box
4. Sticker collection and progress
5. Small footer or festive message

Avoid excessive animations that make the page slow or difficult to use. Respect reduced-motion preferences.

## 8. Suggested implementation phases

### Phase 1 — Inspect and plan
- Inspect the existing Next.js app, routes, styling, dependencies, and component conventions.
- Identify the best location for the Christmas feature.
- Propose a minimal implementation plan.
- Confirm the project can load the MediaPipe model and assets.

### Phase 2 — Camera foundation
- Add the Christmas page and camera UI.
- Implement webcam permission/start/stop.
- Display the video preview.
- Load Face Landmarker and detect a face.
- Show useful loading and error states.

### Phase 3 — AR stickers
- Implement canvas overlay rendering.
- Start with Santa hat and reindeer antlers.
- Calculate positions/sizes using face landmarks.
- Add the remaining character stickers.
- Implement character selection and camera capture/download.

### Phase 4 — Surprise box and rewards
- Build gift box animation.
- Implement random reward selection without duplicates until all are unlocked.
- Show a Christmas wish and character reward.
- Persist unlocked characters.
- Add collection progress and completion state.

### Phase 5 — Polish and testing
- Test desktop and mobile layouts.
- Test camera permission denied and camera unavailable cases.
- Test camera cleanup and route navigation.
- Test sticker alignment at different face sizes and angles.
- Test reward persistence and duplicate prevention.
- Check performance, accessibility, and reduced-motion behavior.
- Ensure unrelated portfolio pages still work.

## 9. Acceptance criteria

The feature is ready when:

- [ ] It is integrated into the existing portfolio without replacing or breaking it.
- [ ] The Christmas page is responsive.
- [ ] The user can explicitly start and stop their webcam.
- [ ] A face can be detected in the browser.
- [ ] At least Santa and reindeer stickers track the face in real time.
- [ ] The user can switch between unlocked stickers.
- [ ] The user can capture and download a photo.
- [ ] The surprise box has an opening/reveal animation.
- [ ] Opening a box reveals a wish and a character reward.
- [ ] Duplicate rewards are prevented until all characters are unlocked.
- [ ] Unlocked characters persist after refresh.
- [ ] The collection shows accurate unlock progress.
- [ ] Camera tracks are stopped when no longer needed.
- [ ] Camera frames are not uploaded to a server.
- [ ] Existing portfolio functionality remains intact.

## 10. Instructions to the coding AI

Start by inspecting the existing repository. Report:
1. The Next.js version and whether the project uses App Router or Pages Router.
2. Whether TypeScript and Tailwind CSS are already configured.
3. Existing animation, icon, and state-management libraries.
4. The current route/layout structure and the best integration point.
5. Any compatibility concerns for MediaPipe.

Then implement incrementally, following the phases above. Reuse existing project conventions and dependencies. Do not rewrite the whole portfolio. Do not invent existing files or assume dependencies are installed. If sticker image assets are not available, create clear asset placeholders and document the exact filenames and dimensions needed; do not use random unrelated images as final character artwork.

## 11. Implementation in this portfolio

The feature is integrated at `/christmas` in the existing Next.js 14 App Router project. The route uses the existing TypeScript and Tailwind CSS 4 setup; installed dependencies include `@mediapipe/tasks-vision`, `framer-motion`, and `lucide-react`. A Christmas link is available in the portfolio navigation.

The implementation includes explicit camera start/stop, browser-local MediaPipe Face Landmarker processing, face-relative sticker placement, photo capture/download, a ten-character collection, starter Santa and reindeer stickers, a no-duplicate-until-complete gift reward flow, and `localStorage` persistence. The responsive feature respects reduced motion for its gift animation. MediaPipe's WASM and face model load from public CDN/storage URLs, so a network connection is needed to initialize tracking. Camera access requires HTTPS or localhost.

### Artwork placeholders

Original transparent sticker artwork was not supplied. Character previews and camera overlays currently use emoji placeholders. Replace them with original or properly licensed transparent PNG/WebP artwork under `public/christmas/stickers/` using these filenames: `santa.png`, `reindeer.png`, `fairy.png`, `elf.png`, `snowman.png`, `sunny-sleigh-pal.png`, `sunny-reindeer-pal.png`, `sunny-elf-pal.png`, `gingerbread.png`, and `star.png`. Recommended canvas: 512 × 512 px, transparent background, artwork centered with safe padding. The three sunny pals are original concepts, not Minions.

Implemented files: `src/app/christmas/page.tsx` and `src/components/christmas/ChristmasExperience.tsx`.
