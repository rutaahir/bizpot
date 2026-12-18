# TechnoGuide — Video Presenter & Floating Contact Hub

An isolated, lazy-loaded video presenter (`<TechnoGuide />`) anchored at the bottom-right of `/ta`.

## 1. Video Pipeline
- Source file: `public/mascot/techno-welcome.mp4` (`3840×2160`, `30fps`, `10.03s`, `2.04 MB`, H.264 + AAC audio, white studio background).
- Because `ffmpeg` was not present on the build host, `TechnoGuide` uses **real-time browser canvas keying** (`requestVideoFrameCallback` + `rAF` fallback) with a border flood-fill + green-halo despill pass on the center 32% crop, keeping the boy's white t-shirt 100% opaque while making the exterior white background transparent.

## 2. Editing Config, Captions & Contact Info
All editable values live in [`src/config/techno-guide.config.ts`](../../config/techno-guide.config.ts):
- `videoSrc`, `durationSeconds`, `pointAtSeconds` (`POINT_AT_SECONDS`)
- `captions` (`{ at, text }[]`)
- `phoneDisplay`, `phoneRaw`, `whatsappNumber`, `whatsappPrefill`, `email`, `workingHours`, `address`, `quoteHref`
- `technologies`, `socials`, `enabled`

## 3. Replaying or Swapping the Video
- **Replay**: Click **Watch welcome again** inside the Contact Hub header, visit `http://localhost:3000/ta?guide=replay`, or run `window.replayTechnoGuide()` in DevTools.
- **Swap video**: Replace `public/mascot/techno-welcome.mp4` and update `durationSeconds`, `pointAtSeconds`, and `captions` in `src/config/techno-guide.config.ts`.
- **Disable**: Set `enabled: false` in `src/config/techno-guide.config.ts`.
