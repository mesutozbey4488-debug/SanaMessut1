# Project memory

## Product intent & audience

- **SanaMessut** by Zehradgnozby Ux — vocabulary/word-learning app (earlier name "Sanasto9" is outdated), Vite + React via Bolt/StackBlitz.
- App includes game list, playable sessions, settings, listening settings, signup, word lists ("Tüm Kelimeler", "Favoriler"), onboarding/repair flow, batch word adding.
- Backend: remote Supabase (URL + anon key embedded in `src/lib/supabase.ts`, synced with `.env`); Cloudflare Workers/AI used for word-meaning generation and AI image generation.
- User communicates in Turkish; assistant responds in Turkish.
- User transfers project Bolt → GitHub → new Bolt accounts; cross-account portability is a core requirement. GitHub repo: `mesutozbey8844-bot/SanaMessut`.
- **Offline Android app goal: completed.** Capacitor + Android platform, app id `com.sanamessut.app`.
- User consistently demands scoped changes: nothing outside requested edits may be altered or broken; never delete/reset user data. PWA-side code must not be touched when fixing APK-only issues.

## Brand personality & voice

- User values non-breaking fixes, root-cause explanations, simple-language Turkish reports, and avoiding wasted tokens on repeat debugging.
- Honest test reporting required: untested features must not be reported as working.
- If a response is cut off, resume from where it stopped — continue without restarting.
- Tasks can span sessions (Bolt token limits); user re-supplies context on resume.

## Visual design & UX direction

- App shell: **top header bar** + **bottom navigation**; both hidden during active game sessions, restored on completion/exit.
- **Bottom nav:** blue default; selected tab darker tone + light-blue background highlight.
- **Back buttons:** app-wide unified translucent light-blue background with thin blue border.
- "Listeler ve kelimeler" cards: icons left of title, reduced height matching other cards.
- Listening settings button on game screen: small, thin, less prominent; selected word-lists box uses light-blue background.
- Login screen has a **"Bağlantıyı test et"** self-diagnosis button.
- **Repair button** appears only when a service worker controls the page.
- Writing games show blue/green feedback flashes that auto-fade.
- **Game top bar (info bar):** title text, close (X) icon, and word counter are all **blue**; button/background colors untouched (applies to all games).
- **Native Android safe areas:** must be **blue**, matching PWA look; implemented via native edge-to-edge overlay (Android 15 defaults to white).
- **Android system back-button hierarchy (implemented):** game → "Oyunlar" main menu; inside "Listeler ve Kelimeler" → parent list screen → "Oyunlar"; main screens → "Oyunlar" (no app exit); open panels close first; on "Oyunlar" home → exit app. Applies to native APK and browser/PWA.

## Decisions, constraints & rationale

- Stack: **Vite + React**, Tailwind CSS, Lucide React icons, JSX, `@/` alias → `src/`. No extra UI packages (per `.bolt/prompt`).
- **Current correct database:** Supabase project ref `pkvsbxlonyojzjofgodo` (11 lists, 27 words, user's real data). Old project DB: `ptmgthsocmcrzsvmaqyf`.
- **Stale-connection root cause (recurred 3×):** embedded Supabase URL/key in `src/lib/supabase.ts` go stale on transfers; fix is overwriting embedded constants from `.env` and rebuilding. Same staleness hit **GitHub Actions Secrets**; user must update `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` in GitHub Secrets — not yet confirmed.
- **GitHub Actions APK pipeline (working, preserved):** workflow `.github/workflows/android-apk.yml`; user edits removing `capacitor-cordova-android-plugins` from `android/settings.gradle` and `android/app/build.gradle` must be preserved.
- Locally built APKs: signed `SanaMessut.apk` (~3.4 MB) + debug APK, in project root, overwrite-install. Play release needs user's own key (Play App Signing recommended).
- **TTS architecture (latest):** APK now uses the **same Web Speech API (`speechSynthesis`) path as the PWA** by default; the Android native TTS bridge remains only as fallback when Web Speech API is unavailable. This replaced the earlier native engine setup (default-quality voice, media-stream routing, speech queue).
- **Listening game (game 12) APK lag/stall fix (latest):** caused by Android native `onDone` waits; removed for APK by unifying on the Web Speech path, including Finnish–Turkish transitions. Zero-wait settings preserved. **PWA side untouched.** New signed + debug APKs built; signed APK verified to contain the Web Speech code. Not yet device-tested by user.
- **Speech speed persistence:** local device settings always take priority; remote used only when no local record; auto voice selection never touches speed.
- **Voice selection:** dropdowns show all device voices unfiltered, language in parentheses.
- **Offline architecture (implemented):**
  - `public/sw.js`: caches app shell, JS/CSS, fonts, word images; **never caches Supabase data requests**.
  - `index.html`: startup script registers own SW, cleans old/foreign workers, reloads once only if a foreign worker was removed.
  - `src/lib/offlineStore.ts`: key-value device storage (Capacitor-compatible) for snapshots + pending progress queue.
  - `LibraryContext.tsx`: opens with last cached data when offline; results auto-synced when online.
- Offline-capable: open, all pages, games, tests, favoriting, progress, seen images, TTS. Online-only: signup/login, word CRUD, AI image generation, cloud sync. First open needs one online session.
- **Android build environment (Debian 12):** Android SDK 36, Java 21 (Adoptium), Gradle wrapper; environment can reset between sessions — re-setup may be needed; recurring: `local.properties` rewrite, `MainActivity` one-line access fix on rebuilds. Env/build fixes only — app code untouched.
- Builds verified after changes; hard refresh (Ctrl+Shift+R) for cache issues. Known pre-existing lint: 3 errors in service worker file, unrelated.
- **PWA redeploy requirement:** browser-side behavior changes only go live after user republishes from Bolt; installed PWA keeps old version until then.
- Cloudflare AI image generation: fixed earlier by switching deprecated SDXL to FLUX model with correct request shape.

## Open questions & assumptions

- **Device testing pending for latest build:** APK Web Speech audio path + game 12 listening lag/stall fix unverified on user's phone (Finnish + Turkish TTS quality, responsiveness).
- **GitHub Secrets update not confirmed:** until user updates Supabase secrets, Actions-built APKs will still hit the old DB.
- Earlier rebuilt APK features (correct DB, blue safe areas, back-button hierarchy, offline mode) still awaiting user device verification.
- Browser/PWA back-button change not yet live until user republishes; untested after publish.
- Real-device offline behavior partially unverified (open with internet off, cached images visible, TTS works).
- SW coexistence with repair button and Capacitor WebView context untested; Web Speech fallback path in APK untested.
- Sync conflict handling is basic (queue + replay); multi-device conflict edge cases unconfirmed.
- FLUX image-generation fix: end-to-end batch word adding on user's side not yet confirmed.
- Next possible steps: device testing, Play Store publishing support (Play Console account, listing, privacy policy, user's own signing key).