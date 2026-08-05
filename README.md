# Tinder IHK App

A phone-only Expo app for discovering apprenticeship paths through a short onboarding questionnaire, Tinder-style job swiping, detailed career profiles, and a persistent Saved Jobs portfolio.

The prototype uses English local sample content and hardcoded match scores. It does not require an API or account.

## Current flow

1. Every fresh app launch starts with eight work-preference questions. This intentional reset makes demos and testing repeatable.
2. Discover presents ten complete, image-led apprenticeship profiles. Swipe left or press reject to pass; swipe right or press save to add the job to Saved Jobs.
3. Tap a card to open salary progression, training, day-to-day conditions, traits, career paths, and qualifications.
4. Saved Jobs persists locally with AsyncStorage, supports sorting by match, salary, or deadline, and can share a plain-text portfolio through the platform share sheet.
5. Profile shows a basic hardcoded student identity, goal, background, and preferences alongside live Saved Jobs and answered-question counts.
6. Successful save and remove actions provide a short confirmation after local persistence succeeds.
7. The menu provides Discover, Saved Jobs, Profile, Retake Questionnaire, and Clear Saved Jobs.

Onboarding answers stay in memory for the current session only. Saved job IDs persist between launches.

## Run on a phone

1. Install [Expo Go](https://expo.dev/go) on a supported iOS or Android phone.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start Expo:

   ```bash
   npm start
   ```

4. Scan the terminal QR code with the iOS Camera app or Expo Go on Android. The phone and computer should use the same network.

If local network discovery is blocked, start a tunnel:

```bash
npx expo start --tunnel
```

## Development commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start Expo and show the phone QR code |
| `npm run android` | Open the Android emulator or connected device |
| `npm run ios` | Open the iOS simulator on macOS |
| `npm run web` | Start the browser preview used for visual QA |
| `npm test -- --runInBand` | Run the Jest and React Native Testing Library suite |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run lint` | Run ESLint |

## Project layout

```text
src/
  App.tsx                         Root screen controller and saved-job state
  theme.ts                       Shared color, spacing, and radius tokens
  types.ts                       Apprenticeship and onboarding domain types
  data/
    apprenticeships.ts           Ten complete English sample profiles
    onboarding.ts                Eight work-preference questions
    profile.ts                   Read-only hardcoded student profile
  storage/
    savedJobsStorage.ts          Versioned AsyncStorage adapter
  components/
    AppHeader.tsx                Phone header and navigation controls
    AppMenu.tsx                  Discover, portfolio, profile, retake, and clear menu
    OnboardingScreen.tsx         One-question-at-a-time onboarding
    DiscoverScreen.tsx           Discovery header and swipe deck
    SwipeDeck.tsx                Swipe gesture, animation, and action controls
    Card.tsx                     Image-led apprenticeship card
    JobDetailScreen.tsx          Full scrollable job information
    SavedJobsScreen.tsx          Sorted persistent portfolio and sharing
    ProfileScreen.tsx            Identity, live counts, background, and preferences
    ui/
      ActionToast.tsx            Accessible save and remove confirmations
      Buttons.tsx                Shared primary and secondary actions
      TagList.tsx                Shared traits and career-path chips
__tests__/                       Component, integration, data, and storage tests
```

## Prototype boundaries

- English only; German localization is planned later.
- Match percentages are hardcoded and do not yet use questionnaire answers.
- Jobs are local sample data rather than live IHK listings.
- Saved Jobs is device-local and has no account or cloud synchronization.
- Profile details are hardcoded and read-only.
- Portfolio sharing is plain text rather than PDF generation.
