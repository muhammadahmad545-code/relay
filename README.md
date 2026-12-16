<p align="center"><img src="assets/icon.png" width="112" alt="Relay logo: a paper plane leaving a dotted trail from a sending device"></p>

# Relay

Send files and text between nearby devices with no internet, no account and no cloud. Phone to phone, or phone to any laptop browser.

Relay is an Android app. The phone runs a small encrypted server on your local network for as long as the Receive screen is open; the other device talks to it directly.

**[Download the latest APK](https://github.com/muhammadahmad545-code/relay/releases/latest)**

Pick the file ending in **`-arm64-v8a.apk`**: that is the right one for almost every phone from the last several years. `-armeabi-v7a.apk` is for older 32-bit phones and `-x86_64.apk` for emulators and Chromebooks. Installed apps update themselves to the matching file.

## What's new in 1.6

- **No more lost transfers by accident:** leaving the Send or Receive screen while a file is still moving now asks first (*Keep going* / *Stop and leave*) instead of cancelling it silently.
- **Progress you can read:** the big ring follows the bytes sent, so one large file moves smoothly instead of jumping from 0 to 100%, and each transfer shows the time left ("about 2 min left").

## What's new in 1.5

- **Updates keep going in the background:** after you tap Update you can leave the app or let the phone sleep; the download continues (progress is in the notification shade) and a notification says when it is ready to install. Opening the app picks it up where it is.
- **Clearer Updates section:** Settings → Updates shows *Check for updates* with your version and the app's size, and a Check button. Release notes are tidied and hidden while downloading.

## What's new in 1.4

- **Appearance, your way:** Settings → Appearance. Pick the theme (system, light, dark), an accent from 12 presets or any colour with the colour picker, a background tone (neutral, warm, cool, tinted or pure black), the font (Inter, Manrope, Space Grotesk, Lora or the system font), text size and bold text, density, corner shape, depth (flat, soft shadows or glass), the navigation bar style and animations.
- **Live preview:** the Appearance screen redraws itself with your choices before you press Apply, and Reset to default is one tap away. Custom colours are adjusted just enough to stay readable in both themes.
- **Calmer motion when you want it:** reduced motion (or Android's Remove animations) turns sliding, scaling and springs into simple fades.

## What's new in 1.3

- **A real logo.** A paper plane leaving its sending device, on the launcher, the splash screen and the notification.
- **Quick Settings tile.** Add *Relay receive* to the notification shade: one tap opens Receive and starts a session. The tile lights up while a session is running.
- **Shortcuts on the app icon.** Long-press Relay for *Receive* and *Send*.
- **App lock.** Optional fingerprint, face or screen-lock prompt when Relay opens. While it is on, Relay is hidden from screenshots and the recent-apps preview.
- **Manage received files.** Share or delete a received file straight from History; History shows how much space received files use, and marks files you deleted.

## What's new in 1.2

- **Calmer, cleaner design:** plain surfaces, a docked tab bar, clear type and no distracting motion.
- **Share to Relay:** share files or text from any app (Gallery, Files, WhatsApp, Chrome) and Relay opens Send with them already added.
- **Tested end to end on every build:** an Android emulator runs the app like a user before any release.

## What's new in 1.1

- **Redesigned** with tab navigation, an animated aurora hero, weekly transfer stats and a first-run introduction.
- **Transfers survive the background.** A foreground service with Wi-Fi and wake locks keeps a transfer running when the screen locks or you switch apps.
- **Replay protection.** Every encrypted request carries a nonce the phone refuses to accept twice, and cancel/complete requests are now encrypted too.
- **Robustness.** Abandoned uploads are reaped after a minute; at most four uploads run at once; disk space is reserved per transfer; a full disk says so.
- **Laptop downloads stream to disk** in Chromium browsers, and every download reports back to the phone when it finishes or stops.
- **Full-screen QR code**, tap a received file to open it, optional auto-copy of received text, history search and filters.

## What it does

- **Phone to phone.** One phone shows a QR code, the other scans it and sends files of any type and size, or the text on its clipboard.
- **Phone to laptop, with nothing installed on the laptop.** Type the phone's address into any browser. The page shows a code; scan it with the phone and the browser is linked. Drag files in to send them to the phone, or download what the phone shares.
- **Works without a router.** Turn on the phone's hotspot and connect the other device to it. Mobile data is never used.
- **Resumes after drops.** Files move in 512 KB chunks. If the connection breaks, the sender asks the receiver where it got to and continues from there.
- **Encrypted end to end.** Every file, file name and text is encrypted with AES-256-GCM using a one-time key that exists only for the session.
- **Updates itself.** The app checks this repository's releases, downloads the new APK, verifies its SHA-256 and hands it to the Android installer.
- **Transfer history** stored on the phone only. Received files land in `Downloads/Relay`.

## How the security works

| Step | What happens |
|---|---|
| Session key | Opening Receive generates a random 256-bit key. It is kept in memory and discarded when the screen closes. |
| Phone to phone | The key travels inside the QR code, so it is never sent over the network. |
| Laptop browser | The browser creates a P-256 key pair and shows the public key as a QR code. The phone scans it, performs ECDH and leaves the session key wrapped for that browser, for one pickup only. Someone listening on the network sees only public values. |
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
- **Tests** cover the wire protocol end to end against a reference server built on Node's OpenSSL bindings: interoperability of the bundled cryptography, multi-chunk transfers, resume after a dropped connection, cancellation, browser linking, and rejection of a browser that tries to collect someone else's key.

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

## License

MIT
