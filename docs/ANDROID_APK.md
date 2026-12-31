# The Android test app (APK)

`android/` turns the finished web build into an Android app for testers. It is **not** a Play Store release.
The app is one full-screen web view (`MainActivity.java`) that plays the game from files inside the app.

- **No internet needed.** Everything is inside the APK, and the app doesn't ask for internet access.
- **Saves stay on the phone**, in the app's own storage (the game's normal saves). Uninstalling the app or
  clearing its data deletes them. The browser version and the app don't share saves.
- **Save codes:** the short 8-letter codes need the server, so in the app the game gives the long code instead.
  A short code made in the browser can't be loaded in the app; a long code can.
- **The whole screen is the game's**, behind the camera hole too. The app tells the page how much the hole covers
  (`--cut-top` and the others, read by the game's styles), so buttons stay clear of it.
- **Back** closes the window on top, like Esc. It never closes the game.
- **It doesn't update by itself.** Build a new APK and install it.

## Build it

Needs Java 17 or newer, Gradle 8.13 or newer (8.x) and the Android SDK (`ANDROID_HOME`). Android Studio brings all three:
open the `android/` folder in it. From a terminal, in the project folder:

```bash
npm run build
```

```bash
cd android && gradle assembleDebug
```

The APK is `android/app/build/outputs/apk/debug/app-debug.apk`.

## Installing over an older version

Android only installs an update that is signed with the **same key**. A test build is signed with the debug key of
the computer that built it (`~/.android/debug.keystore`). An APK built on another computer needs the old app
uninstalled first, which deletes its saves: copy the long save code before that. Never put a signing key in the project.
