# AniTrack — phone-only starter (PWA)

A dark, local-first anime watch tracker that can be installed on Android as a web app.

## What works
- Add/edit/delete anime
- Add seasons and released episode counts
- Tap individual episodes to mark watched/unwatched
- Search and filter library
- Activity history
- JSON backup and restore
- Offline app shell after first load (when hosted over HTTPS)

## Run it using only your Android phone
1. Install a code editor such as Acode or use GitHub's web interface.
2. Create a GitHub repository named `anitrack`.
3. Upload every file in this folder, keeping `index.html`, `style.css`, `app.js`, `manifest.json`, and `sw.js` in the repository root.
4. In repository Settings → Pages, publish the `main` branch from `/ (root)`.
5. Open the published HTTPS URL in Chrome on Android.
6. Chrome menu → Add to Home screen / Install app.

Alternative: use any static HTTPS host that supports ordinary HTML files and service workers.

## Data and privacy
The library is stored in localStorage on this device/browser. Clearing browser site data can erase it. Export JSON backups regularly. This version does not upload your anime list to a server.

## Automatic playback detection — honest limitation
This PWA cannot read another Android app's playback state. Android isolates apps. Crunchyroll, AniLab and Animelo would need to expose useful media-session/notification metadata or provide a supported history export/API. A browser page cannot grant itself cross-app access.

For a true native automatic detector, a Kotlin Android app would need to be built and installed. That normally requires an Android build environment (Android Studio on a computer, or a compatible cloud build service). A phone-only path can edit and host this PWA, but it cannot turn this PWA into a privileged native playback observer.

Do not provide AniTrack with Crunchyroll passwords, session cookies, or private tokens. Do not use accessibility scraping to bypass app protections.

## Episode counting
Each watched episode is stored as an individual record keyed by anime ID + season + episode. This makes repeated updates idempotent. Unknown released episode counts can be left blank.
