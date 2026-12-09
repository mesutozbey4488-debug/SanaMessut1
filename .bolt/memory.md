# Project memory

## Product intent & audience

- **SanaMessut** by Zehradgnozby Ux — vocabulary/word-learning app (earlier name "Sanasto9" is outdated), Vite + React via Bolt/StackBlitz.
- App includes game list, playable sessions, settings, listening settings, signup, word lists ("Tüm Kelimeler", "Favoriler"), onboarding/repair flow, batch word adding, word image assignment (AI-generated + batch).
- Backend: remote Supabase (URL + anon key embedded in `src/lib/supabase.ts`, synced with `.env`); Cloudflare Workers/AI used for word-meaning generation and AI image generation.
- User communicates in Turkish; assistant responds in Turkish.
- User transfers project Bolt → GitHub → new Bolt accounts; cross-account portability is a core requirement. GitHub repo: `mesutozbey8844-bot/SanaMessut`.
- **Offline Android app goal: completed.** Capacitor + Android platform, app id `com.sanamessut.app`.
- User consistently demands scoped changes: nothing outside requested edits may be altered or broken; never delete/reset user data. PWA-side code must not be touched when fixing APK-only issues.

## Brand personality & voice

- User values non-breaking fixes, root-cause explanations, simple-language Turkish reports, and avoiding wasted tokens on repeat debugging.
- Honest test reporting required: untested features must not be reported as working.
- If a response is cut off, resume from where it stopped — continue without restarting (has happened; user re-supplies context).
- Tasks can span sessions (Bolt token limits).

## Visual design & UX direction

- App shell: **top header bar** + **bottom navigation**; both hidden during active game sessions, restored on completion/exit.
- **Bottom nav:** blue default; selected tab darker tone + light-blue background highlight.
- **Back buttons:** unified translucent light-blue background with thin blue border.
- "Listeler ve kelimeler" cards: icons left of title, reduced height.
- Listening settings button on game screen: small, thin, less prominent; selected word-lists box uses light-blue background.
- Login screen has a **"Bağlantıyı test et"** self-diagnosis button.
- **Repair button** appears only when a service worker controls the page.
- Writing games show blue/green feedback flashes that auto-fade.
- **Game top bar:** title, close (X), word counter all **blue**; button/background colors untouched (all games).
- **Native Android safe areas** must be **blue** via native edge-to-edge overlay (Android 15 defaults to white).
- **Android system back-button hierarchy (implemented):** game → "Oyunlar"; inside "Listeler ve Kelimeler" → parent list screen → "Oyunlar"; main screens → "Oyunlar" (no app exit); panels close first; on "Oyunlar" home → exit app. Applies to APK and browser/PWA.
- **Word management (latest):** long-press shows only "Tümünü seç" and "Seçenekler"; the top "Toplu Görsel Ata" buttons were removed. All bulk/single actions (taşıma, kopyalama, durum, görsel ata, sil) live in the "Seçenekler" panel, which opens for single-word selection too; action names made consistent with panel title.

## Decisions, constraints & rationale

- Stack: **Vite + React**, Tailwind CSS, Lucide React icons, JSX, `@/` alias → `src/`. No extra UI packages (per `.bolt/prompt`).
- **Correct database:** Supabase ref `pkvsbxlonyojzjofgodo` (11 lists, 27 words). Old project DB: `ptmgthsocmcrzsvmaqyf`.
- **Stale-connection root cause (recurred 3×):** embedded Supabase URL/key in `src/lib/supabase.ts` go stale on transfers; fix is overwriting embedded constants from `.env` and rebuilding. Also affected GitHub Actions Secrets (update still unconfirmed).
- **Image service (latest):** live image endpoint works (HTTP 200); missing Cloudflare secrets ruled out — both secrets exist. Browser-side image calls were moved from direct Cloudflare calls to **Supabase standard function invocation**, fixing connection errors; real error codes now surfaced on failure.
- **GitHub Actions APK pipeline (working, preserved):** workflow `.github/workflows/android-apk.yml`; user edits removing `capacitor-cordova-android-plugins` from `android/settings.gradle` and `android/app/build.gradle` must be preserved.
- Locally built APKs: signed `SanaMessut.apk` (~3.4 MB) + debug APK in project root; overwrite-install works. Play release needs user's own key (Play App Signing recommended).
- **TTS architecture:** APK uses the same **Web Speech API (`speechSynthesis`)** path as the PWA by default; Android native TTS bridge only as fallback. Android native `onDone` waits removed (fixed game 12 listening lag/stall, incl. Finnish–Turkish transitions). Zero-wait settings preserved; **PWA side untouched**.
- **Speech speed persistence:** local device settings always take priority; remote used only when no local record; auto voice selection never touches speed.
- **Voice selection:** dropdowns show all device voices unfiltered, language in parentheses.
- **Offline architecture (implemented):**
  - `public/sw.js`: caches app shell, JS/CSS, fonts, word images; **never caches Supabase data requests**.
  - `index.html`: registers own SW, cleans old/foreign workers, single reload only if a foreign worker was removed.
  - `src/lib/offlineStore.ts`: key-value device storage (Capacitor-compatible) for snapshots + pending progress queue.
  - `LibraryContext.tsx`: opens with last cached data when offline; results auto-synced when online.
- Offline-capable: open, all pages, games, tests, favoriting, progress, seen images, TTS. Online-only: signup/login, word CRUD, AI image generation, cloud sync. First open needs one online session.
- **Android build environment (Debian 12):** SDK 36, Java 21 (Adoptium), Gradle wrapper; environment resets between sessions — recurring: `local.properties` rewrite, `MainActivity` one-line access fix on rebuilds. Env/build fixes only — app code untouched.
- Builds verified after changes; hard refresh (Ctrl+Shift+R) for cache issues. Known pre-existing lint: 3 errors in service worker file, unrelated.
- **PWA redeploy requirement:** browser-side changes go live only after user republishes from Bolt.
- Cloudflare AI image generation: fixed earlier by switching deprecated SDXL to FLUX model with correct request shape.

## Open questions & assumptions

- **Latest session (Seçenekler menu + image-call refactor):** built and type-checked clean, but **no APK was generated** and nothing device-tested yet.
- **GitHub Secrets update not confirmed:** until user updates Supabase secrets, Actions-built APKs still hit the old DB.
- Earlier rebuilt APK features (correct DB, blue safe areas, back-button hierarchy, offline mode, Web Speech TTS + game 12 fix) still awaiting user device verification (Finnish + Turkish TTS quality, responsiveness).
- Browser/PWA back-button change not yet live until user republishes; untested after publish.
- Real-device offline behavior partially unverified (open with internet off, cached images visible, TTS works).
- SW coexistence with repair button and Capacitor WebView context untested; Web Speech fallback path in APK untested.
- Sync conflict handling is basic (queue + replay); multi-device conflict edge cases unconfirmed.
- End-to-end batch word adding with FLUX image generation not yet confirmed by user.
- Next possible steps: device testing of latest UI changes, new APK build, Play Store publishing support (Play Console account, listing, privacy policy, user's own signing key).