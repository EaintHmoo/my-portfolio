# New Year 2027 Celebration Experience
## Feature Brief for Next.js Portfolio

**Project:** Existing personal portfolio  
**Feature:** New Year 2027 Celebration Experience  
**Target occasion:** December 31, 2026 – January 2027  
**Status:** Feature proposal / implementation brief

---

## 1. Overview

Add a festive, interactive **New Year 2027 Celebration Experience** to the existing portfolio.

The portfolio already includes two Christmas-related interactive features:

1. **Camera with Christmas Filters** – visitors can open their webcam and apply character stickers or festive filters.
2. **Surprise Box** – visitors click a gift box to reveal a random wish.

The New Year feature should build on these existing components instead of recreating them from scratch. Reuse the camera and surprise-box functionality where practical, and update their content and visual theme for New Year.

### Main goals

- Give portfolio visitors a fun, memorable experience.
- Demonstrate frontend skills: React state, component composition, animation, browser APIs, and responsive UI.
- Keep the feature easy to maintain and remove or switch when the seasonal event ends.
- Preserve the existing portfolio and its current functionality.

---

## 2. Recommended User Experience

Create a dedicated New Year celebration section or page with a premium festive design.

### Suggested landing section

**Headline:** `WELCOME 2027`  
**Subheading:** `A New Beginning — Celebrate • Capture • Wish • Dream`

Show four interactive experiences:

1. New Year Camera
2. Surprise Box
3. New Year Countdown
4. Wish Lantern

Each experience should be accessible from a clear card or button. On mobile, cards should stack or form a horizontally scrollable section.

### Visual direction

- Dark navy, deep purple, and subtle gradients.
- Gold and warm-white highlights.
- Fireworks, confetti, glowing particles, and soft light effects.
- Large, elegant `2027` typography.
- Smooth but restrained animations.
- Respect `prefers-reduced-motion` and provide a usable experience without animation.

Avoid making the interface too busy or allowing effects to obscure text and controls.

---

## 3. Feature Details

### 3.1 New Year Camera

**Purpose:** Reuse the existing Christmas webcam/filter experience with New Year-themed overlays.

Suggested overlays:

- 2027 glasses
- Golden crown
- Party hat
- Confetti
- Fireworks background
- Other festive stickers

Expected behavior:

1. Visitor opens the camera feature.
2. Explain that camera permission is needed.
3. Request webcam access only after the visitor chooses to open the camera.
4. Show the camera preview.
5. Let the visitor select and remove overlays.
6. Allow the visitor to take a snapshot if the existing camera supports capture.
7. Provide a clear way to close the camera and stop all media tracks.

Implementation notes:

- Reuse the existing camera component and permission handling.
- Reuse the current sticker positioning/overlay system if available.
- Ensure camera tracks are stopped when the camera is closed or the component unmounts.
- Handle permission denied, missing camera, and camera-in-use errors.
- Do not upload or store camera images unless the visitor explicitly chooses an upload feature.

### 3.2 New Year Surprise Box

**Purpose:** Upgrade the existing gift-box interaction with New Year content.

When a visitor clicks the surprise box:

1. Play an opening animation.
2. Reveal one random item.
3. Show the result in a readable card or modal.
4. Allow the visitor to open the box again.

Possible surprise categories:

- New Year wishes
- Career encouragement
- Learning and personal-growth messages
- Friendship and kindness
- Fun challenges
- Lucky colors

Example content:

- “May 2027 bring you new opportunities and meaningful achievements.”
- “Keep learning, keep building, and trust your progress.”
- “Your next chapter can be your best one yet.”
- “Make time for the people and things that matter.”

Implementation notes:

- Keep content in a separate data file, for example `newYearWishes.ts`.
- Add category and language fields if bilingual support is desired.
- Avoid showing the same item repeatedly until the available items have been used, if practical.
- Include a replay/open-again action.
- Use a button with an accessible label; do not make the box clickable only through a non-semantic `div`.

### 3.3 New Year Countdown

**Purpose:** Show the time remaining until January 1, 2027.

Display:

- Days
- Hours
- Minutes
- Seconds

At zero, transition to a celebration state:

- Display “Happy New Year 2027!”
- Trigger a short fireworks/confetti animation.
- Stop or reduce unnecessary animation loops after the celebration.

Important date/time considerations:

- The intended countdown timezone should be explicit. If the event is for Myanmar, use `Asia/Yangon`; if it is for a global audience, state which timezone is being used.
- Calculate remaining time from the target timestamp rather than decrementing a counter blindly.
- Clean up intervals/timeouts when the component unmounts.
- Avoid hydration mismatches in Next.js by rendering time-dependent content safely on the client.

Since the event date may already have passed, make the component date-aware: after January 1, 2027, show a welcome/celebration message or hide the countdown instead of displaying negative values.

### 3.4 Wish Lantern

**Purpose:** Let visitors write a wish for 2027 and release an animated lantern.

Expected behavior:

1. Visitor enters a short wish.
2. Validate that the text is not empty and enforce a reasonable character limit.
3. Visitor clicks “Release My Wish”.
4. A lantern appears and floats upward.
5. The wish is shown briefly or displayed on the lantern.
6. Visitor can create another wish.

First version can be entirely client-side. Do not imply that wishes are public or permanently saved unless a backend is implemented.

Optional future backend:

- Save wishes through a Laravel API.
- Add moderation and spam protection before displaying public submissions.
- Define retention and privacy behavior.
- Do not expose private or unmoderated submissions to other visitors.

---

## 4. Suggested Component Structure

Adapt the names to the existing project conventions. Do not duplicate components that already exist.

```text
components/
  new-year/
    NewYearExperience.tsx
    NewYearHero.tsx
    NewYearFeatureGrid.tsx
    NewYearCamera.tsx
    NewYearSurpriseBox.tsx
    NewYearCountdown.tsx
    WishLantern.tsx
    FireworksCanvas.tsx
    NewYearWishCard.tsx

data/
  newYearWishes.ts
  newYearStickers.ts

hooks/
  useNewYearCountdown.ts
```

Possible page placement:

```text
app/
  new-year-2027/
    page.tsx
```

If the portfolio uses the Pages Router, place the page in the existing `pages` structure instead. Follow the project's current routing and component conventions.

### Component responsibilities

| Component | Responsibility |
|---|---|
| `NewYearExperience` | Compose the celebration page |
| `NewYearHero` | Heading, introduction, and visual theme |
| `NewYearFeatureGrid` | Navigation to interactive features |
| `NewYearCamera` | Reuse existing webcam and overlay functionality |
| `NewYearSurpriseBox` | Reuse gift interaction with New Year content |
| `NewYearCountdown` | Countdown and celebration state |
| `WishLantern` | Wish input and lantern animation |
| `FireworksCanvas` | Optional decorative fireworks effect |

---

## 5. Suggested Data Shape

Example TypeScript data for surprise-box messages:

```ts
export type NewYearWish = {
  id: string;
  category: "success" | "career" | "learning" | "friendship" | "fun";
  language: "en" | "my";
  message: string;
};

export const newYearWishes: NewYearWish[] = [
  {
    id: "wish-001",
    category: "success",
    language: "en",
    message: "May 2027 bring you new opportunities and meaningful achievements.",
  },
  {
    id: "wish-002",
    category: "learning",
    language: "en",
    message: "Keep learning, keep building, and trust your progress.",
  },
  {
    id: "wish-003",
    category: "friendship",
    language: "en",
    message: "May your year be filled with kindness, laughter, and good people.",
  },
];
```

Add Burmese messages after reviewing the wording for natural language and correctness. Keep all content outside the UI component so it is easy to update.

---

## 6. Technology Recommendations

Use the technologies already installed in the project where possible.

| Need | Suggested approach |
|---|---|
| Framework | Existing Next.js version |
| Language | TypeScript |
| Styling | Existing CSS/Tailwind setup |
| UI animation | Existing animation library; optionally Motion |
| Confetti | `canvas-confetti` |
| Fireworks | Canvas 2D or CSS; Three.js is optional, not required |
| Camera | Existing `getUserMedia` implementation |
| Local persistence | LocalStorage only for non-sensitive preferences/goals |
| Backend | Optional Laravel API for moderated public wishes |

Do not add a new dependency if the existing project can implement the feature cleanly.

---

## 7. Next.js and Browser API Considerations

- Components that use `navigator.mediaDevices`, `window`, `localStorage`, timers, or canvas should run on the client.
- Add `"use client"` only to components that need client-side behavior, not automatically to the entire page.
- Avoid accessing browser globals during server rendering.
- Clean up intervals, animation frames, event listeners, and camera media tracks.
- Avoid hydration errors caused by random values or current time being generated differently on the server and client.
- Keep animation components isolated so they do not cause unnecessary rerenders across the whole page.
- Provide keyboard-accessible controls, visible focus states, and meaningful accessible labels.
- Respect reduced-motion preferences.

---

## 8. Responsive Design and Accessibility

Test at mobile, tablet, and desktop widths.

Requirements:

- No horizontal overflow.
- Camera preview and stickers scale correctly.
- Buttons are large enough for touch interaction.
- Text remains readable over animated backgrounds.
- Every interaction is keyboard accessible.
- Images and decorative effects have appropriate alternative text or are hidden from assistive technology when purely decorative.
- Provide a reduced-motion experience.
- Do not autoplay sound. If sound is added, provide a visible mute/unmute control.

---

## 9. Implementation Plan

### Phase 1 — New Year theme

- Create the New Year page/section.
- Add hero and feature navigation.
- Apply the New Year color palette and typography.
- Confirm the existing portfolio still works.

### Phase 2 — Reuse existing features

- Adapt the camera stickers for New Year.
- Update surprise-box content.
- Preserve existing camera permission and cleanup behavior.
- Verify both features on mobile and desktop.

### Phase 3 — New interactions

- Implement the date-aware countdown.
- Add the wish lantern interaction.
- Add fireworks/confetti with cleanup and reduced-motion support.

### Phase 4 — QA and polish

- Test camera permission granted and denied.
- Test camera close/unmount cleanup.
- Test countdown before and after the target date.
- Test repeated surprise-box interactions.
- Test empty and overlong wish input.
- Test responsive layout and keyboard navigation.
- Check browser console for errors and hydration warnings.
- Check performance on mobile devices.

---

## 10. Acceptance Criteria

The feature is ready when:

- [ ] The New Year experience is accessible from the existing portfolio.
- [ ] The design is responsive on mobile, tablet, and desktop.
- [ ] Existing Christmas camera functionality has been reused or safely adapted.
- [ ] Camera permission is requested only after user interaction.
- [ ] Camera tracks stop when the camera is closed or the component unmounts.
- [ ] The surprise box reveals a valid New Year wish.
- [ ] Surprise-box interactions work repeatedly without errors.
- [ ] Countdown uses an explicit timezone and handles the post-event date.
- [ ] Wish Lantern validates input and displays the visitor's wish.
- [ ] Animations do not block interaction or make the page unusable.
- [ ] Reduced-motion and keyboard-accessibility basics are supported.
- [ ] No existing portfolio pages or features are broken.

---

## 11. Scope and Priorities

### MVP — Build first

1. New Year visual theme and landing section.
2. Reuse the existing camera with New Year filters.
3. Reuse the existing surprise box with New Year wishes.
4. Add a date-aware countdown.

### Optional enhancement

5. Wish Lantern.
6. Fireworks and confetti polish.
7. Burmese/English content switch.
8. Laravel-backed public wishes with moderation.

Avoid adding all optional features before the existing camera and surprise box are stable.

---

## 12. Instructions for an AI Coding Assistant

Before changing code:

1. Inspect the existing Next.js project structure and identify whether it uses App Router or Pages Router.
2. Inspect the existing Christmas camera/filter and surprise-box implementations.
3. Identify reusable components, hooks, styles, assets, and dependencies.
4. Preserve the existing portfolio design system and coding conventions.
5. Do not replace working features or rewrite unrelated pages.
6. Propose the smallest safe set of changes before implementation.

During implementation:

- Use TypeScript and the project's existing conventions.
- Reuse existing camera and surprise-box logic wherever possible.
- Keep content and data separate from presentation.
- Handle loading, permission, empty, and error states.
- Clean up browser resources and animation loops.
- Keep the page responsive and accessible.

After implementation:

- Summarize files created or modified.
- Explain how to run and test the feature.
- Report any assumptions or features that still need assets, backend endpoints, or configuration.
- Do not claim a feature is complete unless it has actually been implemented and tested.
