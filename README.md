# Tinder IHK App

An **Expo** (React Native) mobile app — a Tinder-style swipe deck for matching
with **IHK apprenticeships** (Ausbildungsplätze). Swipe right to save a listing,
left to skip.

Runs in **Expo Go** with no native build required. The swipe interaction uses
only React Native core (`Animated` + `PanResponder`).

- Expo SDK 54 · React Native 0.81 · React 19 · TypeScript

## Run it in Expo Go

1. **Install [Expo Go](https://expo.dev/go)** on your phone (App Store / Play Store).
   Make sure it supports **Expo SDK 54**.
2. **Install dependencies** (once):

   ```bash
   npm install
   ```

3. **Start the dev server:**

   ```bash
   npm start
   ```

4. **Open the app:**
   - A QR code appears in the terminal. Scan it with the **Camera app (iOS)** or
     the **Expo Go app (Android)**.
   - Your phone and computer must be on the **same Wi-Fi network**. If that
     doesn't work (e.g. restricted network), use a tunnel:

     ```bash
     npx expo start --tunnel
     ```

   - Or press `a` / `i` in the terminal to launch an Android emulator / iOS
     simulator if you have one set up.

## Project layout

```
index.js                 # Entry point — registerRootComponent(App)
app.json                 # Expo app config
metro.config.js          # Metro bundler (Expo defaults)
babel.config.js          # babel-preset-expo
tsconfig.json            # TypeScript config (extends expo/tsconfig.base)
src/
  App.tsx                # Root component (header + deck)
  theme.ts               # Colors / spacing / radius tokens
  types.ts               # Shared TypeScript types
  data/
    apprenticeships.ts   # Sample listing data (swap for an API)
  components/
    Card.tsx             # Presentational apprenticeship card
    SwipeDeck.tsx        # Gesture + animation swipe logic
__tests__/App.test.tsx   # Smoke test (jest-expo + RN Testing Library)
```

## Scripts

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm start`         | Start the Expo dev server (QR code)           |
| `npm run android`   | Open on an Android emulator/device            |
| `npm run ios`       | Open on an iOS simulator (macOS)              |
| `npm run web`       | Run in the browser                            |
| `npm test`          | Run the Jest test suite                       |
| `npm run lint`      | Lint with ESLint (eslint-config-expo)         |
| `npm run typecheck` | Type-check with TypeScript                    |

## Building a standalone app

Expo Go is for development. To ship real App Store / Play Store builds (or an
installable APK), use [EAS Build](https://docs.expo.dev/build/introduction/):

```bash
npm install -g eas-cli
eas build --platform android   # or ios
```

## Next steps

- Replace `src/data/apprenticeships.ts` with a real IHK listings API.
- Add tappable Like / Nope / Undo buttons that drive `SwipeDeck` imperatively.
- Persist matches (AsyncStorage) and add a matches screen + navigation.
