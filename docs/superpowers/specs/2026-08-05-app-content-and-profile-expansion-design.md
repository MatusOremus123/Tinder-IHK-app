# App Content and Profile Expansion Design

## Goal

Make the existing phone-only apprenticeship discovery prototype feel like a fuller application without redesigning it. The expansion adds more local English content, a longer work-preference questionnaire, a basic hardcoded profile, and lightweight action feedback while preserving the approved white, gray, and blue visual system.

## Product Constraints

- Preserve the current screen hierarchy, visual tokens, imagery treatment, typography, card anatomy, menu pattern, and phone-only layout.
- Keep all visible copy in English.
- Keep all new content local and hardcoded; no API, authentication, account editing, or backend is added.
- Continue showing onboarding on every fresh launch for demonstrations and testing.
- Keep onboarding answers in memory for the current session only.
- Keep job match scores hardcoded and independent of questionnaire answers.
- Continue persisting only saved-job identifiers through AsyncStorage.

## Chosen Approach

Use a balanced expansion rather than a redesign or a content-only patch. The app will grow from three to eight onboarding questions and from six to ten complete apprenticeship profiles. A new Profile screen will use hardcoded personal details plus two live app-state counts. Short confirmation messages will acknowledge successful save and remove actions.

The existing application-level typed screen controller remains appropriate. Profile becomes one additional screen destination, and the current hamburger menu gains one navigation item. No navigation framework or bottom tab bar is introduced.

## Experience Design

### Expanded onboarding

Onboarding contains eight single-choice questions and retains the current one-question-per-screen layout, progress indicator, answer list, Continue button, and Skip action. The existing questions remain:

1. Comfort with getting dirty while working.
2. Ideal team size.
3. Ability to work under pressure.

Five additional questions learn work-related preferences:

4. Preferred work setting: outdoors, workshop or job site, office or studio, or a mix.
5. Most satisfying activity: building or fixing, creating, solving technical problems, or organizing and helping.
6. Preferred amount of computer work: most of the day, as a useful tool, or as little as possible.
7. Preference for routine, a balance, or frequent new challenges.
8. Preferred impact: helping customers, supporting a team, improving the community, or making useful things.

Each question has concise answer labels that fit a narrow phone. Continue remains disabled until an answer is selected, while Skip advances without storing an answer. Progress updates from `1 of 8` through `8 of 8`. Completing or skipping the last question opens Discover.

Retake Questionnaire clears the current session answers and returns to the first of eight questions. Reloading or starting a new native app session does the same. Match scores remain unchanged sample data.

### Expanded apprenticeship content

The existing six profiles remain. Four complete English profiles are added:

- Electrician
- Automotive Technician
- IT Specialist
- Office Management Assistant

Each new profile supplies every field required by the current apprenticeship type: image, category, salary range and progression, hardcoded match score, overview, training duration and school, training pay, day-to-day conditions, traits, career paths, qualifications, deadline metadata, and next step.

The four profiles participate everywhere existing jobs do: Discover, swipe looping, Job Details, Saved Jobs, sorting, sharing, and persisted-ID restoration. The current card and detail layouts are reused without new card variants.

### Basic profile

Profile is accessible through a new **Profile** item in the hamburger menu. It uses the existing `AppHeader`, safe-area behavior, spacing scale, neutral section surfaces, outlined chips, and restrained blue accent.

The profile shows:

- A simple initials avatar.
- Hardcoded name: Alex Morgan.
- Hardcoded location: Berlin.
- Hardcoded status: Student.
- Hardcoded goal: Find a practical apprenticeship with room to grow.
- Hardcoded education: Lower secondary certificate.
- Hardcoded language: German B2.
- Hardcoded preference chips covering hands-on work, variety, teamwork, and practical problem solving.
- Live Saved Jobs count derived from the current saved IDs.
- Live questionnaire progress derived from answered questions in the current session, displayed out of eight.

The screen is read-only. It does not contain edit controls, account settings, a profile photo upload, login, or persistence for personal details. If onboarding questions were skipped, progress counts only answered questions.

### Action feedback

Successful saves and removals display a compact temporary message above the bottom safe area, for example **Construction Worker saved** or **Construction Worker removed**. The message reuses the existing dark neutral error-banner geometry, near-black background, white text, and rounded corners. A blue checkmark identifies a save, while a white outlined remove icon identifies a removal. It disappears automatically after 2.5 seconds.

Only one temporary message is visible at a time. A later action replaces the current message and restarts its timer. The message announces itself politely to screen readers and does not block navigation or touch input.

Success feedback appears only after the AsyncStorage write resolves. If persistence fails, the existing storage error treatment appears instead and no success message is shown. Clearing all saved jobs continues to use its confirmation dialog and existing error behavior; it does not require a new success message in this scope.

### Menu

The hamburger menu contains:

- Discover
- Saved Jobs
- Profile
- Retake Questionnaire
- Clear Saved Jobs

Selecting Profile closes the drawer and opens the Profile screen. Profile includes the same menu trigger as the other main screens. Existing menu behavior and visual styling stay unchanged.

## Component and State Boundaries

### Local data

- `src/data/onboarding.ts` owns all eight question definitions.
- `src/data/apprenticeships.ts` owns all ten complete job profiles.
- A new `src/data/profile.ts` exports the typed hardcoded personal details and preference tags.

The profile data type is kept separate from transient counts so the fixed content remains reusable and the screen receives live values explicitly.

### Root application state

The root screen union gains `{name: 'profile'}`. The root continues owning onboarding answers and saved IDs, and it passes `savedCount` and `answeredCount` to Profile.

The root also owns optional transient feedback state containing a message, action kind, and monotonically increasing identifier. Setting feedback schedules dismissal after 2.5 seconds. Effect cleanup prevents stale timers from updating an unmounted component, and a new feedback item replaces the previous timer.

### Components

- `ProfileScreen` renders the read-only identity block, goal, live overview, education, language, and preference chips.
- `AppMenu` gains an `onProfile` callback and Profile menu item.
- A focused shared `ActionToast` component renders accessible temporary success feedback.
- Existing onboarding, card, swipe, detail, saved-list, header, tag, and button components are reused rather than restyled.

## Data Flow and Failure Handling

Profile personal details are imported from local data and never mutated. Live profile counts flow from root state into the screen. No new storage key or migration is required.

Save and remove actions retain the existing optimistic UI and rollback behavior. The root waits for persistence to resolve before showing the success message. A rejected write restores the previous saved IDs and shows the existing non-disruptive error banner. Consecutive actions cannot leave multiple timers or messages active.

Unknown persisted job IDs continue to be ignored. Adding four known IDs requires no storage-format change because persistence stores only a versioned array of strings.

## Accessibility

- Profile sections use readable headings and text rather than decorative-only labels.
- The initials avatar has an accessibility label identifying it as Alex Morgan's profile.
- Live overview values have clear labels such as Saved Jobs and Questions Answered.
- The action message uses a polite live region and concise text.
- Menu and navigation controls retain explicit button roles and labels.
- New question choices expose selected state through the existing accessible answer component.
- No information is conveyed by color alone.

## Testing Strategy

Jest and React Native Testing Library will cover:

- The data set contains exactly ten unique, complete apprenticeship profiles.
- Onboarding contains exactly eight unique questions with valid answer choices.
- New question selections, skips, progress labels, and completion behavior work through question eight.
- Profile renders the hardcoded identity, location, goal, education, language, and preference tags.
- Profile receives and renders current saved-job and answered-question counts.
- Profile opens from the menu and the menu closes after navigation.
- Saving and removing show the correct confirmation only after successful persistence.
- A new confirmation replaces the previous one and dismisses automatically.
- Storage failure shows the existing error and does not show success feedback.
- The four new jobs work through Discover, Job Details, Saved Jobs, sorting, sharing, and ID restoration without regressions.

Static verification includes the complete Jest suite, TypeScript, ESLint, Expo configuration validation, and `git diff --check`.

Rendered verification uses the in-app browser at 390×844 and 375×667. The walkthrough covers all eight onboarding questions, Discover with the expanded deck, saving and removing a job with visible feedback, opening Profile, and confirming live counts. Screenshots are compared with the existing accepted design for palette, typography, spacing, card proportions, menu styling, icon treatment, and first-viewport balance. The expansion must not introduce a new navigation system or change the current visual language.

## Out of Scope

- Editing or persisting profile details.
- Authentication, accounts, avatars, or cloud synchronization.
- Dynamic match-score calculation or recommendations based on answers.
- Bottom navigation, notifications, streaks, recent activity, or application tracking.
- German localization.
- Live apprenticeship APIs.
- Tablet or desktop-specific layouts.
- Changes to the approved card, detail, saved-list, or onboarding visual system beyond the additional content and temporary feedback.
