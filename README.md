<p align="center"><img src="assets/icon.png" width="112" alt="Relay icon: a paper plane leaving a dotted trail"></p>

<h1 align="center">Relay</h1>

<p align="center"><b>Send files and text to a nearby phone or laptop. No internet, no account, no cloud.</b><br>
The phone becomes a small encrypted server, so the laptop needs nothing but a browser.</p>

<p align="center">
<a href="https://github.com/muhammadahmad545-code/relay/releases/latest"><img src="https://img.shields.io/github/v/release/muhammadahmad545-code/relay?label=Download%20APK&style=for-the-badge&color=0f766e" alt="Download the latest APK"></a>
<a href="https://github.com/muhammadahmad545-code/relay/actions/workflows/build.yml"><img src="https://img.shields.io/github/actions/workflow/status/muhammadahmad545-code/relay/build.yml?branch=main&style=for-the-badge&label=build%20and%20tests" alt="Build and test status"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0f766e?style=for-the-badge" alt="MIT licence"></a>
</p>

<p align="center">
<img src="docs/screenshots/receive.png" width="24%" alt="Receive: the QR code and address other devices use to connect">
<img src="docs/screenshots/receiving.png" width="24%" alt="Files arriving from a laptop, with speed and progress">
<img src="docs/screenshots/history.png" width="24%" alt="History of received files with totals">
<img src="docs/screenshots/home-dark.png" width="24%" alt="Home in the dark theme, with this week's transfers">
</p>
<p align="center"><img src="docs/screenshots/laptop.png" width="97%" alt="The laptop page, sending a video to the phone"></p>
<p align="center"><sub>Real screens: the app on an Android emulator and its laptop page in Chrome, during one real transfer of test files.</sub></p>

## Why it is interesting

- **Nothing to install on the laptop.** The phone serves the whole client as one page. The page shows a code, the phone scans it, and the session key reaches that browser locked, so nobody else on the network can read it.
- **The encryption works where browsers switch theirs off.** Built-in browser cryptography is disabled on local `http://` pages, so Relay brings audited pure-JavaScript AES-GCM and P-256, and tests them against OpenSSL.
- **File data never crosses the JavaScript bridge.** A Kotlin module decrypts each 512 KB piece and writes it straight to disk, so large files do not fill the app's memory.
- **Made for bad Wi-Fi.** A dropped connection resumes from the last piece received, right up to the final step, and a foreground service keeps going with the screen off.
- **Tested like another device would use it.** Every code change installs the app on an emulator, reads the QR code from a screenshot, uploads a file through the real encrypted protocol and compares it byte for byte.

## Install

1. Download **`relay-<version>-arm64-v8a.apk`** from the [latest release](https://github.com/muhammadahmad545-code/relay/releases/latest). It fits almost every phone from the last several years; `armeabi-v7a` is for older 32-bit phones.
2. Open it and allow the install.
3. Tap **Receive** on one phone and **Send** on the other, or open the address Relay shows in a laptop's browser.

New versions are offered inside the app. See the [changelog](CHANGELOG.md) for what changed.

## Features

- **Phone to phone**: one phone shows a QR code, the other scans it and sends files of any type, or the text on its clipboard.
- **Phone to laptop, both ways**: drag files onto the page to send them to the phone, or download what the phone shares.
- **Works without a router**: turn on one phone's hotspot and connect the other device to it. Mobile data is never used for a transfer.
- **Follows the network**: change Wi-Fi or turn on the hotspot while Receive is open and the code updates by itself.
- **Share from any app**: send photos or text to Relay from the Android share sheet.
- **Quick to reach**: a Quick Settings tile and icon shortcuts open Receive in one tap.
- **History** with search, totals, and share or delete for received files. Files land in `Downloads/Relay`.
- **App lock** with fingerprint, face or screen lock, which also hides Relay from screenshots.
- **Your style**: light and dark themes, accent colours, fonts, text size and reduced motion.
- **Updates itself** from this repository's releases, checking each download's SHA-256 before installing.

## How the security works

| Step | What happens |
|---|---|
| Session key | Opening Receive generates a random 256-bit key. It is kept in memory and discarded when the screen closes. |
| Phone to phone | The key travels inside the QR code, so it is never sent over the network. |
| Laptop browser | The browser creates a P-256 key pair and shows the public key as a QR code. The phone scans it, performs ECDH and leaves the session key wrapped so that only that browser can open it, for three minutes. Someone listening on the network sees only public values. |
| Every message | `nonce (12 bytes) ‖ ciphertext ‖ tag (16 bytes)`, with the purpose of the message (for example `chunk:<transfer>:<index>`) bound in as associated data, so a captured chunk cannot be replayed into another position or transfer. |
| Requests | Each request carries a token derived from the key by SHA-256, compared in constant time. |
| Scanned codes | The app only accepts pairing codes that point at private network addresses, so a malicious QR code cannot make it send files to the internet. |

**Limits, stated plainly.** Relay protects against anyone passively listening on the network. The browser page itself is served over plain HTTP, because browsers do not trust certificates for local addresses; an attacker who can actively tamper with traffic on your Wi-Fi could alter that page. Phone-to-phone transfers do not have this weakness, because no code is downloaded. Use the browser client on networks you trust.

Browsers disable their built-in cryptography on plain-HTTP pages, so the browser client bundles audited pure-JavaScript implementations ([noble](https://paulmillr.com/noble/)).

## How it is built

```
src/app/                     Screens (Expo Router): home, receive, send, history, settings
src/lib/                     Pairing-code parsing, transfer store, SQLite history
modules/relay-transfer/
  android/                   Kotlin: HTTP server, AES-GCM, ECDH linking, phone-to-phone client
  web/                       Browser client (TypeScript), bundled into one HTML file inside the APK
plugins/                     Config plugin that wires release signing into the Gradle build
```

- **React Native 0.88 + Expo SDK 58** (New Architecture), TypeScript, Expo Router.
- **Custom native module in Kotlin** using the Expo Modules API. File data never crosses the JavaScript bridge: the server decrypts chunks and writes them to disk natively, then moves the finished file into the public Downloads folder through MediaStore, which needs no storage permission.
- **[Basalt Core](https://github.com/muhammadahmad545-code/basalt-core)** provides the theme, UI kit, settings store and self-updater shared by all Basalt apps.
- **21 unit and protocol tests.** The protocol tests run the laptop client against a reference server built on Node's OpenSSL bindings: multi-chunk transfers, resuming after a dropped connection, cancelling, linking, replayed requests, and a browser that tries to collect someone else's key.
- **End-to-end tests** then drive the finished app on an Android emulator before a change counts as passing.

## Permissions

| Permission | Why |
|---|---|
| Camera | Scanning pairing codes. Nothing is recorded. |
| Network | The local transfer itself, and the update check against GitHub. |
| Install packages | Handing a downloaded update to the Android installer. |
| Notifications and foreground service | The *Relay is receiving/sending* notification that keeps a transfer alive while the screen is off. |
| Biometrics (only if you turn on App lock) | Asking for your fingerprint, face or screen lock. Relay never sees the fingerprint itself. |

No storage, contacts, location or microphone access. No analytics.

## Honest limits

- Both devices must be on the same network (Wi-Fi, or one device's hotspot). Some public and office Wi-Fi networks block devices from reaching each other; use a hotspot there.
- Android allows a background *data sync* service about six hours a day. Very long sessions end with a message; open Receive again to continue.
- Anyone who can see your QR code during a session can connect. Close Receive when you are done; every new session gets a new key.
- Deleting a received file removes it from `Downloads/Relay` on this phone only; copies the sender kept are untouched.

## Development

```bash
npm install
npm test
npm run typecheck
npm run prebuild
npx expo run:android
```

`node --import tsx modules/relay-transfer/web/dev.mts` serves the browser client against the reference server, so the laptop side can be worked on without a phone.

Pushing a tag `vX.Y.Z` that matches `package.json` builds a signed APK in GitHub Actions and publishes it as a release.

## Part of Basalt

Relay belongs to **Basalt**, a family of offline Android apps that share one design and one update system:
[Nearchat](https://github.com/muhammadahmad545-code/nearchat) ·
[Gymdesk](https://github.com/muhammadahmad545-code/gymdesk) ·
[Autopilot](https://github.com/muhammadahmad545-code/autopilot) ·
[Notivault](https://github.com/muhammadahmad545-code/notivault) ·
[Scanly](https://github.com/muhammadahmad545-code/scanly) ·
[Clocked](https://github.com/muhammadahmad545-code/clocked) ·
[Plania](https://github.com/muhammadahmad545-code/plania)

## Licence

[MIT](LICENSE)
