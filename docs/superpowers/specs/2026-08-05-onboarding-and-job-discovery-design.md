# Onboarding and Job Discovery Design

## Goal

Turn the existing Expo swipe prototype into a coherent, phone-only apprenticeship discovery experience based on the supplied wireframes. The finished flow includes a repeatable onboarding questionnaire, swipeable job discovery, detailed job information, and a persistent saved-jobs portfolio.

## Product Constraints

- The app targets portrait iOS and Android phones only.
- All visible copy is English. German localization is intentionally deferred.
- The onboarding questionnaire appears on every fresh app launch for testing and demonstrations.
- Questionnaire answers affect only the current session and do not calculate match scores.
- Match percentages are hardcoded sample data.
- Saved jobs persist locally between launches.
- The app remains an offline-capable prototype backed by local sample data; no API or account system is added.
- The supplied wireframes define the information hierarchy and primary interactions. The implementation may polish typography, spacing, imagery, and controls while preserving that structure.

## Chosen Approach

Use a lightweight application-level screen controller rather than adding a navigation framework. The current app is small enough for an explicit screen-state union covering onboarding, discovery, job details, and saved jobs. This keeps the prototype easy to understand while allowing each screen and reusable UI element to live in a focused component.

Add AsyncStorage as the only required runtime dependency. It stores saved job identifiers, not onboarding completion or questionnaire answers.

## User Flow

### App launch and onboarding

Every fresh app launch begins at question one. The onboarding contains the three questions represented in the wireframes:

1. Comfort with getting dirty while working.
2. Ideal team size.
3. Ability to work under pressure.

Each question occupies a full phone screen and shows progress, a single-choice answer group, a primary **Continue** button, and a secondary **Skip** button. Continue is enabled after an answer is selected. Skip records no answer and advances. Completing or skipping the third question opens Discover.

Questionnaire answers remain in memory only. Opening **Retake Questionnaire** from the menu resets the current answers and returns to question one. A full reload or new native launch also returns to question one.

### Discover and swiping

Discover presents a single dominant job card with the next card subtly visible behind it. Each card includes:

- A large job image.
- Job title and salary range.
- A hardcoded match percentage.
- A short description or selected traits.
- Clear reject and save controls in addition to the swipe gesture.

Swiping or pressing reject advances without saving. Swiping right or pressing save stores the job ID and advances. Saving the same job again does not create duplicates. Tapping the informational area of the active card opens Job Details without triggering a swipe.

The deck may loop through the sample jobs for demonstration purposes. Previously saved jobs can still appear in the deck, with their saved state visually indicated.

### Job details

Job Details is a vertically scrollable phone screen that follows the tall wireframe. It includes:

- Image, title, category, and match percentage.
- Salary progression across training and post-training stages.
- About section.
- Training duration, school, and training pay.
- Day-to-day setting, team size, and physical demand.
- Trait chips.
- Career-path chips and a long-term note.
- Language and school-degree qualifications.

A persistent or clearly reachable primary action adds the job to Saved Jobs. When already saved, the control communicates that state and offers removal. A secondary action returns to Discover. All actions are functional.

### Saved Jobs

Saved Jobs shows the persistent portfolio as compact rows containing an image, job title, salary, duration, hardcoded match score, and a sample next step. Filter chips provide lightweight local sorting or filtering by match, salary, and deadline. Each saved job opens its detail screen and can be removed.

An empty state explains how to save jobs and provides a route back to Discover. **Clear Saved Jobs** is available from the menu and requires confirmation before removing the stored IDs.

The portfolio action creates a plain-text summary of saved jobs and opens the platform share sheet so the prototype provides a real export path without adding document-generation infrastructure. The visible label will describe the actual action, such as **Share Portfolio**.

### Menu

The hamburger menu provides:

- Discover
- Saved Jobs
- Retake Questionnaire
- Clear Saved Jobs

The menu appears on the main discovery, detail, and saved screens. It closes after navigation or an action.

## Visual System

The UI is designed exclusively for portrait phones and respects top and bottom safe areas. It adapts to short and tall phone screens through scrolling and flexible spacing, not desktop breakpoints.

The supplied grayscale wireframes become a clean production-style visual system:

- White primary canvas.
- Soft neutral-gray section surfaces and card backgrounds.
- Near-black primary text with muted gray secondary text.
- Existing blue used sparingly for progress, selected answers, focus, and saved states.
- Rounded cards and compact outlined chips.
- Native system typography with a clear hierarchy and accessible touch targets.
- Real listing images from the existing sample data rather than gray placeholder blocks, with a neutral fallback when an image fails.

The app keeps the wireframes' dense information hierarchy on Job Details and the simpler, image-led hierarchy on Discover.

## Component and Data Boundaries

### Application state

The root app owns the active screen, current questionnaire step and answers, selected job, saved-job identifiers, menu visibility, and storage loading state. Screen changes use typed actions or narrow callbacks rather than exposing the complete state object to every child.

### Screen components

- `OnboardingScreen` renders one question and emits answer, continue, and skip events.
- `DiscoverScreen` composes the swipe deck, header, menu trigger, and saved-state behavior.
- `JobDetailScreen` renders the complete job information and save/remove actions.
- `SavedJobsScreen` renders filters, saved rows, export, and empty state.

### Shared components

- `AppHeader` provides the menu trigger and optional back action.
- `AppMenu` owns the menu presentation and emits navigation commands.
- `ChoiceList` renders accessible single-choice questionnaire answers.
- `TagList` renders traits and career paths consistently.
- `PrimaryButton` and `SecondaryButton` standardize the main actions.
- `JobCard` renders the Discover card content while `SwipeDeck` owns gestures and animation.

### Data model

The apprenticeship type expands to include hardcoded salary stages, match score, category, overview, training facts, work-environment facts, traits, career paths, qualifications, next step, and deadline metadata. All sample copy is English and lives in the local apprenticeship data module.

Question definitions live in a separate local data module so content is independent from the questionnaire screen. Saved jobs are persisted as a versioned JSON payload containing job IDs. Unknown or deleted IDs are ignored when reading stored data.

## Persistence and Failure Handling

The app reads saved job IDs from AsyncStorage during startup while onboarding remains immediately usable. Storage failures do not block the demo: the app falls back to an empty saved list and exposes a short, non-disruptive error message when a save, remove, or clear operation fails.

Writes occur after explicit save, remove, or clear actions. UI state updates immediately and is reconciled if the storage write fails. Duplicate job IDs are removed before persistence. Invalid stored JSON resets safely to an empty portfolio.

Remote image failures show a styled neutral fallback with a simple image icon. The app never shows a blank screen because of missing images or storage data.

## Accessibility

- Buttons and menu items use explicit accessibility roles and labels.
- Questionnaire choices expose selected state.
- Swipe actions have equivalent visible buttons.
- Touch targets are at least 44 points where practical.
- Text remains readable at phone accessibility font sizes without hiding primary actions.
- Color is not the only indicator for saved, selected, or error states.

## Testing Strategy

Jest and React Native Testing Library cover behavior at component and app level:

- A fresh mount begins on onboarding question one.
- Selecting and continuing advances through the questions.
- Skipping advances without an answer.
- Finishing onboarding opens Discover.
- Retaking resets the current questionnaire.
- Job-card actions reject or save and advance.
- Tapping a job opens its detail screen.
- Saving from Discover or Job Details persists one unique ID.
- Stored saved jobs load on a later mount while onboarding still appears.
- Saved Jobs renders rows, opens details, removes jobs, filters, shares a summary, and clears after confirmation.
- Empty and malformed storage states remain usable.

Static verification includes TypeScript, ESLint, Jest, and the Expo web build. Rendered verification uses the in-app browser when available, with phone-sized viewports for onboarding, Discover, Job Details, and Saved Jobs. The primary interaction path is exercised from launch through onboarding, saving a job, viewing it in Saved Jobs, opening details, and removing it. Screenshots are compared against the supplied wireframes for hierarchy, density, spacing, card proportions, and control placement.

## Out of Scope

- German localization.
- Dynamic match-score calculation.
- Real IHK job APIs or backend storage.
- User accounts or cloud synchronization.
- Desktop and tablet-specific layouts.
- PDF portfolio generation.
- Push notifications, applications, or employer messaging.
