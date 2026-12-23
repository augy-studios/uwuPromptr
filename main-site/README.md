# uwuPromptr

The app itself: a static site, deployed to [cue.uwuapps.org](https://cue.uwuapps.org)
on Vercel. No build step, no dependencies, no backend.

For the repository as a whole, and for the three specs this app follows, see
the [root README](../README.md).

## What it does

- **Scrolls a script** at a speed you set, with a timer, a reading guide, and
  both mirror axes for anyone shooting through glass.
- **Granular speed and font size.** Font moves a pixel at a time, speed a
  tenth at a time, rather than the whole steps the reference app uses. Hold
  shift for bigger jumps.
- **Multiple scripts**, switched from the menu in the top bar.
- **Remote control** from another device at `/remote?id=CODE`, paired by a six
  character code or the QR code beside it. **Both devices need to be on the
  same network**, see below.
- **Works offline.** Once it has been opened once, the prompter needs no
  connection to open, scroll, save, or edit.
- **Edge Trays**, per `edge-tray-spec.md`. The top bar (the script and its
  panels) and the bottom bar (the transport) each slide off their edge with
  the tab beside them, and a side column holds settings, the mirror and focus
  line toggles, fullscreen and theme. Each is remembered, the side column can
  sit on either edge (Prompter settings > Layout), and while a tray is open
  the script keeps clear of it.
- **An Android app**, in `../android/`, which is this site plus a few native
  extras. Everything app-only here is gated on `AppBridge.has()` and does
  nothing in a browser.
- **A Wear OS watch app**, in `../android/native/wear/`, which drives this
  site inside the Android app on the paired phone: on the prompter page that
  prompter, on the remote page whichever prompter it is connected to.
  `js/watch.js` is the page's side, gated on `AppBridge.has("watch")`.
- **A desktop app** for Windows, macOS and Linux, in `../desktop/`, the same
  way. Its extras are gated on the method they need in `window.cueDesktop`
  (`js/app-desktop.js`), and do nothing in a browser either.

## Keyboard

| Key | Does |
| --- | --- |
| Space, B, period | Start and stop |
| Up, Down | Font size |
| Left, Right, Page Up, Page Down | Speed |
| Shift with any of the above | Bigger steps |
| F | Fullscreen |
| Escape | Reset to the top, or close a modal |

## Layout

```text
css/theme.css       the uwuapps theme system, per uwuapps-theme.md
css/app.css         prompter layout, the update bar, and the remote page
css/liquid-glass.css  liquid glass, per liquid-glass-spec.md
js/glass-page.js    starts the glass and keeps the graphics setting
js/glass.js         what on this site is glass
js/theme.js         7 brand colours, light/dark/time-based mode
js/icons.js         inline SVG icons, hydrated from data-icon
js/ui.js            modals, icon hydration, toasts
js/prompter.js      scrolling, the clock, the settings that shape the read
js/storage.js       scripts and settings, all in localStorage
js/remote.js        both ends of the remote, over WebRTC
js/qr.js            QR encoder, so pairing codes work with no network
js/sw-update.js     the update prompt bar, per update-bar-spec.md
js/edge-tray.js     the three Edge Trays, per edge-tray-spec.md
js/app-bridge.js    the channel to the Android app; inert in a browser
js/app-native.js    the Android app's buttons and settings
js/app-update.js    new Android versions, offered in the update bar
js/nearby.js        the Android app's offline phone-to-phone remote
js/watch.js         the Wear OS watch, through the Android app: its commands
                    in, a summary of the prompter out
js/app-desktop.js   the desktop app's buttons, settings and title bar colour;
                    inert in a browser
js/app.js           the prompter page
js/remote-page.js   the remote page
sw.js               service worker: caches the shell, and waits
check-precache.js   checks sw.js's list against what is on disk
js/icons.test.mjs   checks every icon is centred on its viewBox
index.html          the prompter
remote.html         the remote, served at /remote by cleanUrls
api/turn-credentials.js  short-lived TURN credentials, when a relay is set up
api/app-release.js  the newest Android release, for the app's updater (the
                    phone's APK, never the -watch.apk beside it)
api/push/release.js GitHub webhook: the "new version" notification
.well-known/assetlinks.json  the Android signing key, for links that open the app
```

## Where the data lives

Everything is on the device, in `localStorage`, under the `uwupromptr.`
prefix: the scripts, which one is open, the prompter settings, and the theme.
Nothing is uploaded and there is no account to make.

The one thing that touches the network is pairing a remote. The two devices
find each other through the public PeerJS broker and then talk directly over
WebRTC, so a script never passes through a server. If the broker cannot be
reached, the remote is unavailable and the prompter carries on unchanged.

## The remote needs both devices on one network

**Put them on the same wifi, or share a mobile hotspot from one to the other.**
A phone's hotspot with the laptop joined to it is the most reliable way to do
this anywhere, and it is what to reach for on a shoot or in a venue whose wifi
you do not control.

The reason is WebRTC rather than anything in this app. Two devices on one
network reach each other directly. Across two networks they have to guess each
other's public addresses, and a mobile carrier puts a phone behind a
**symmetric NAT** that assigns a different external port per destination, so
the address the other end is given is wrong before it is used. A laptop on
ethernet and a phone on 5G is exactly that case, and the data channel simply
never opens.

Getting past it needs a **TURN relay**, which is a server that both devices
connect out to and which passes the traffic along. The free PeerJS broker
provides signalling and STUN but no TURN, so one has to be run. `turn-server/`
at the repository root has a coturn setup for a Debian VPS if that is ever
wanted; until one is running, the same-network rule above is the answer.

The remote says so when a connection cannot be opened, rather than reporting
that the prompter hung up.

## Environment

**All optional.** The site is static files plus a few small functions, and
every one of them works, or politely does nothing, without its variables.
`.env.example` lists them: the TURN relay's, and the Android app's
(`FIREBASE_SERVICE_ACCOUNT`, `GITHUB_WEBHOOK_SECRET`, `GITHUB_TOKEN`), which
`../android/FIREBASE-SETUP.md` walks through.

Two IDs are written into the HTML directly. Both are public, client-side
identifiers rather than secrets, and there is no build step that could
substitute them in from anywhere else:

| Value | Where | What it is |
| --- | --- | --- |
| `G-FMCYFTFPEL` | `index.html`, `remote.html`, `404.html` | Google Analytics measurement ID |
| `ca-pub-9715826188316382` | `404.html` | AdSense publisher ID |

To change either, edit the `<head>` of each page that carries it.

## Theme

Two axes that combine freely: seven brand colours and three mode settings,
per `uwuapps-theme.md` at the repository root. The brand colour drives the
prompter itself:

- **Light mode:** the brand colour is the background, the text is near-black.
- **Dark mode:** the background is near-black, the text is the brand colour.

Time-based mode follows the device clock, light from 09:00 up to but not
including 18:00. The two hours appear both in `js/theme.js`
(`LIGHT_FROM_HOUR`, `LIGHT_UNTIL_HOUR`) and in the pre-paint script in each
`<head>`, which cannot import anything and has to resolve the mode before
first paint. **Change them together.**

## When a change does not show up

Nearly always one of two things, and they look identical from the outside:
the page loads, the change is not there, and no update bar appears to say why.

1. **`VERSION` in `sw.js` was not bumped.** The browser compares the worker
   byte for byte. If that file is unchanged there is no update to find,
   whatever else moved, so the old cache keeps answering and no bar is drawn.
   This is the usual cause. Bump it, reload twice.
2. **Something served a stale `sw.js`.** If a CDN or the browser hands back a
   cached copy of the worker, the new bytes are never seen and the result is
   the same. `vercel.json` sets `Cache-Control: max-age=0, must-revalidate`
   on `sw.js`, the two documents, and the manifest to prevent exactly this.
   Check the response headers on `/sw.js` before looking anywhere else.

While developing on `localhost` or `127.0.0.1` the worker goes to the network
first and falls back to the cache, so an edit shows up on reload without a
version bump. Deployed origins stay cache-first, which is what makes the app
open offline. That means **the update bar cannot be exercised on localhost by
editing a file**: bump `VERSION` to see it, per the check below.

To get out of a wedged state, in devtools: Application, Service Workers,
Unregister, then Application, Storage, Clear site data, then reload.

## Liquid glass

The trays and their bars, the toast, the update and screenshot bars, the
windows and the remote's editing notice are liquid glass: they bend the page
behind them at a rounded edge and are lit from above. Browsers that cannot bend
a page keep frosted glass with the same lit edges. The remote's panels and the
Privacy panel are content, so they are plain. The graphics setting (High or
Low) is in the prompter's settings and the remote's theme window. Low, reduced
transparency and forced colours keep the frosted glass.

`css/liquid-glass.css`, `js/glass-page.js` and `js/glass-blobs.js` are copied unchanged from
[the spec](../docs/liquid-glass-spec.md), and `js/glass.js` lists what is glass.

## Deploying

**Bump `VERSION` in `sw.js` whenever anything the worker serves changes.** It
is the trigger for the whole update prompt: the browser compares the worker
byte for byte, so a version left alone is an update bar nobody ever sees.
Treat forgetting as a build error rather than a habit.

It is a plain integer, counting up by one: `2`, then `3`. Not a semantic
version, because nothing here reads it as one. Bump it in the same change
that edits the HTML, CSS, or JavaScript, rather than as a tidy-up before a
deploy, which is the step that gets skipped.

Run both checks before a deploy. Neither needs an install:

```bash
node check-precache.js   # the precache list matches what is on disk
node js/icons.test.mjs   # every icon is centred on its viewBox
```

`check-precache.js` fails on an entry with no file behind it, on a shipped
file nobody precaches, and on a duplicate. The second of those is the one
worth having: a file that is not precached works online and vanishes offline,
which is the failure that only shows up on a train. A file that genuinely
should not be cached goes in `DELIBERATELY_ABSENT` there with its reason.

The worker keeps two caches. `uwuPromptr-shell-{VERSION}` holds the precached
app and is dropped on activate, which is what makes a version bump the update
mechanism. `uwuPromptr-fonts` is not versioned, because the font files are
immutable and keyed by a URL that changes when they do; re-fetching them on
every deploy would cost a flash of unstyled text for nothing. Anything not in
the worker's `KEEP` allowlist is deleted on activate.

The worker deliberately never calls `skipWaiting()` outside its message
handler, and never calls `clients.claim()` on activate. A new version
installs, waits, and only takes over when somebody presses Reload in the
update bar. Adding either call elsewhere to fix a caching complaint turns the
whole design into a silent mid-session takeover, which is what the bar exists
to prevent.

`vercel.json` sets `cleanUrls`, which is what serves `remote.html` at
`/remote`. The service worker maps both spellings to the same cached
document, so the remote opens offline either way. It also sets
`Cache-Control: max-age=0, must-revalidate` on `sw.js`, on both documents,
and on the manifest, so a deploy is actually noticed. Everything else, the
JavaScript and CSS, is free to be cached hard: the worker is what decides
when a new copy is used.

A page asks the browser to re-check for a new worker when the tab becomes
visible again, when the connection comes back, and every thirty minutes,
rather than waiting for whenever the browser would have got round to it. A
tab left open since Tuesday is the exact case the bar exists for.

## Checking a release by hand

The update bar cannot be verified by reading the code. It takes about two
minutes:

1. Open the site, let the worker install, confirm no bar.
2. Bump `VERSION` and deploy, or serve locally.
3. Reload once. The new worker downloads and waits. The bar appears.
4. Press **Not now**. The bar goes. Navigate to another page: it is back,
   because a new version is still ready.
5. Press **Reload**. The page reloads once and the bar is gone.
6. Confirm in devtools that the old worker is gone rather than still waiting.
7. Repeat with the tab left open across the deploy, which exercises the
   `updatefound` path rather than the already-waiting one. Both have to work.

Worth checking at the same time: with the network throttled to offline in
devtools, the prompter still opens, scrolls, and saves an edit.
