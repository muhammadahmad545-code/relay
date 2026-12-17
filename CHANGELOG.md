# Changelog

The main changes in each version of Relay, newest first. Signed APKs are on the [releases page](https://github.com/muhammadahmad545-code/relay/releases).

## 1.6.1

- **The right address on every phone:** with mobile data on, some phones (many with MediaTek chips) could show a mobile-network address that no nearby device can reach. Relay now only offers Wi-Fi and hotspot addresses.
- **Change network without starting again:** join another Wi-Fi or turn on the hotspot while Receive is open, and the code and address update by themselves.
- **A dropped connection at the last moment no longer fails a file** that had already arrived.
- **Sharing a large video to Relay no longer freezes the app** while the file is being read, and copies left behind by an interrupted transfer are cleaned up.
- **App lock and Receive:** picking files to share no longer locks the app behind you.
- **Laptop page:** drop files anywhere on the page, and get a warning before closing it during a transfer.
- **Steadier with the screen off:** Wi-Fi stays at full speed on Android 10 to 13.
- **Safer sharing:** another app can no longer ask Relay to send Relay's own private files.
- **Easier to read:** scrolled content no longer shows through behind the clock, and the QR code has no icon over its corner.
- Totals in History and "This week" count every transfer, not only the latest 200, and several labels read better.

## 1.6

- **No more lost transfers by accident:** leaving the Send or Receive screen while a file is still moving now asks first (*Keep going* / *Stop and leave*) instead of cancelling it silently.
- **Progress you can read:** the big ring follows the bytes sent, so one large file moves smoothly instead of jumping from 0 to 100%, and each transfer shows the time left ("about 2 min left").

## 1.5

- **Updates keep going in the background:** after you tap Update you can leave the app or let the phone sleep; the download continues (progress is in the notification shade) and a notification says when it is ready to install. Opening the app picks it up where it is.
- **Clearer Updates section:** Settings → Updates shows *Check for updates* with your version and the app's size, and a Check button. Release notes are tidied and hidden while downloading.

## 1.4

- **Appearance, your way:** Settings → Appearance. Pick the theme (system, light, dark), an accent from 12 presets or any colour with the colour picker, a background tone (neutral, warm, cool, tinted or pure black), the font (Inter, Manrope, Space Grotesk, Lora or the system font), text size and bold text, density, corner shape, depth (flat, soft shadows or glass), the navigation bar style and animations.
- **Live preview:** the Appearance screen redraws itself with your choices before you press Apply, and Reset to default is one tap away. Custom colours are adjusted just enough to stay readable in both themes.
- **Calmer motion when you want it:** reduced motion (or Android's Remove animations) turns sliding, scaling and springs into simple fades.

## 1.3

- **A real logo.** A paper plane leaving its sending device, on the launcher, the splash screen and the notification.
- **Quick Settings tile.** Add *Relay receive* to the notification shade: one tap opens Receive and starts a session. The tile lights up while a session is running.
- **Shortcuts on the app icon.** Long-press Relay for *Receive* and *Send*.
- **App lock.** Optional fingerprint, face or screen-lock prompt when Relay opens. While it is on, Relay is hidden from screenshots and the recent-apps preview.
- **Manage received files.** Share or delete a received file straight from History; History shows how much space received files use, and marks files you deleted.

## 1.2

- **Calmer, cleaner design:** plain surfaces, a docked tab bar, clear type and no distracting motion.
- **Share to Relay:** share files or text from any app (Gallery, Files, WhatsApp, Chrome) and Relay opens Send with them already added.
- **Tested end to end on every build:** an Android emulator runs the app like a user before any release.

## 1.1

- **Redesigned** with tab navigation, an animated aurora hero, weekly transfer stats and a first-run introduction.
- **Transfers survive the background.** A foreground service with Wi-Fi and wake locks keeps a transfer running when the screen locks or you switch apps.
- **Replay protection.** Every encrypted request carries a nonce the phone refuses to accept twice, and cancel/complete requests are now encrypted too.
- **Robustness.** Abandoned uploads are reaped after a minute; at most four uploads run at once; disk space is reserved per transfer; a full disk says so.
- **Laptop downloads stream to disk** in Chromium browsers, and every download reports back to the phone when it finishes or stops.
- **Full-screen QR code**, tap a received file to open it, optional auto-copy of received text, history search and filters.
