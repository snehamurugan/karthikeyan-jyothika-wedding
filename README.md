# Karthikeyan weds Jyothika — Digital Wedding Invitation

React + TypeScript + Tailwind + Motion. Every piece of wedding information lives in **`src/config.ts`**.

## Fill in before publishing
| Setting | What to do |
|---|---|
| `weddingDate` | `'YYYY-MM-DD'`. Until set, the date and countdown show a clearly marked placeholder (nothing is invented). The countdown targets `startTime` (9:30 AM) in IST. |
| `mapsUrl` | Paste the Google Maps link. Until set, **Explore Venue** tells guests the link is coming. |
| `couplePhoto` | Copy the photo to `public/images/` and set e.g. `'images/couple.jpg'`. Tune the crop with `couplePhotoPosition` (e.g. `'50% 20%'`) and `couplePhotoAspect`. |
| `audioSrc` | Put an instrumental track at `public/audio/ambience.mp3`. Starts automatically when a guest opens the invitation (their tap allows it); they can pause or stop it with the music button. |
| `venueAddress`, `shareUrl` | Optional. `shareUrl` defaults to the page's own address. |

## Run
```
npm install
npm run dev      # preview; add ?previewDate=2027-03-01 to test the date + countdown
npm run build    # production build in dist/ (relative paths, host anywhere)
```

## Structure
`src/components/RoyalScroll.tsx` (scroll physics) · `WaxSeal.tsx` · `Announcement.tsx` · `CouplePortrait.tsx` · `DateReveal.tsx` · `Countdown.tsx` · `CeremonyDetails.tsx` · `ShareInvitation.tsx` · `FinalBlessing.tsx` · `MusicToggle.tsx`

## Assets
`src/assets/svg/floral-corner.svg` is cut from the supplied gold floral frame (background and lettering removed) and used on the maroon backdrop and the date panel. The lace-mandala SVG was reviewed and intentionally left unused.
