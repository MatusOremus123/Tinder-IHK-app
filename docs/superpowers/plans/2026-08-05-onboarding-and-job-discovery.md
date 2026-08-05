# Onboarding and Job Discovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved phone-only English onboarding, apprenticeship discovery, job-detail, and persistent saved-jobs experience from the supplied wireframes.

**Architecture:** Keep navigation as a typed screen-state union in the root Expo component. Focused screen components receive narrow callbacks, `SwipeDeck` owns only swipe mechanics, local data modules own English content, and a versioned AsyncStorage adapter owns saved-job persistence.

**Tech Stack:** Expo SDK 54, React Native 0.81, React 19, TypeScript 5.9, `expo-image`, AsyncStorage, Jest 29, React Native Testing Library 14.

## Global Constraints

- Target portrait iOS and Android phones only.
- All visible copy is English.
- Show onboarding on every fresh app launch; never persist onboarding completion or answers.
- Keep match percentages hardcoded.
- Persist saved job IDs locally between launches.
- Keep the prototype backed by local sample data with no API, account, or cloud sync.
- Preserve the supplied wireframes' information hierarchy while polishing spacing, typography, imagery, and controls.
- Use a lightweight root screen controller; do not add React Navigation or a state-management library.
- Use AsyncStorage as the only new runtime dependency.
- Every gesture has an equivalent visible control, and every visible control performs a real action.

## File Structure

### Create

- `src/data/onboarding.ts` — English onboarding question definitions.
- `src/storage/savedJobsStorage.ts` — versioned AsyncStorage read/write boundary.
- `src/components/ui/Buttons.tsx` — shared primary and secondary buttons.
- `src/components/ui/TagList.tsx` — reusable compact chip list.
- `src/components/AppHeader.tsx` — phone header with menu and optional back action.
- `src/components/AppMenu.tsx` — modal navigation menu.
- `src/components/OnboardingScreen.tsx` — one-question-at-a-time onboarding UI.
- `src/components/DiscoverScreen.tsx` — discovery header and deck composition.
- `src/components/JobDetailScreen.tsx` — full scrollable apprenticeship details.
- `src/components/SavedJobsScreen.tsx` — portfolio list, sorting, empty state, and share action.
- `__tests__/savedJobsStorage.test.ts` — persistence contract tests.
- `__tests__/OnboardingScreen.test.tsx` — questionnaire interaction tests.
- `__tests__/SwipeDeck.test.tsx` — visible swipe-control behavior tests.
- `__tests__/JobDetailScreen.test.tsx` — details and save-state tests.
- `__tests__/SavedJobsScreen.test.tsx` — sorting, sharing, removal, and empty-state tests.

### Modify

- `package.json` and `package-lock.json` — add Expo-compatible AsyncStorage.
- `src/types.ts` — expanded apprenticeship and navigation-safe domain types.
- `src/theme.ts` — approved neutral/blue visual tokens and reusable shadows.
- `src/data/apprenticeships.ts` — complete English sample-job content.
- `src/components/Card.tsx` — image-led wireframe-derived job card.
- `src/components/SwipeDeck.tsx` — tap, save/reject buttons, saved state, and testable actions.
- `src/App.tsx` — typed screen controller, questionnaire session state, saved-job persistence, menu routing, and storage feedback.
- `__tests__/App.test.tsx` — full launch-to-saved-jobs integration behavior.
- `README.md` — updated flow, persistence, and verification commands.

---

### Task 1: Saved-job persistence boundary

**Files:**

- Create: `src/storage/savedJobsStorage.ts`
- Create: `__tests__/savedJobsStorage.test.ts`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `jest.setup.js`

**Interfaces:**

- Produces: `loadSavedJobIds(): Promise<string[]>`
- Produces: `saveSavedJobIds(ids: string[]): Promise<void>`
- Persists: `{version: 1, ids: string[]}` at `@tinder-ihk/saved-jobs`

- [ ] **Step 1: Install the Expo-compatible storage dependency**

Run:

```powershell
npx expo install @react-native-async-storage/async-storage
```

Expected: `package.json` lists `@react-native-async-storage/async-storage`, and Expo reports a compatible version.

- [ ] **Step 2: Configure the AsyncStorage Jest adapter**

Add this line to `jest.setup.js` after the safe-area mock:

```js
jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
```

- [ ] **Step 3: Write failing persistence tests**

Create `__tests__/savedJobsStorage.test.ts`:

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadSavedJobIds,
  saveSavedJobIds,
} from '../src/storage/savedJobsStorage';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('loads an empty list when no portfolio is stored', async () => {
  await expect(loadSavedJobIds()).resolves.toEqual([]);
});

test('stores unique string identifiers in a versioned payload', async () => {
  await saveSavedJobIds(['construction', 'construction', 'media']);
  await expect(loadSavedJobIds()).resolves.toEqual(['construction', 'media']);
});

test('recovers from malformed or unsupported payloads', async () => {
  await AsyncStorage.setItem('@tinder-ihk/saved-jobs', '{broken');
  await expect(loadSavedJobIds()).resolves.toEqual([]);

  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 2, ids: ['construction']}),
  );
  await expect(loadSavedJobIds()).resolves.toEqual([]);
});
```

- [ ] **Step 4: Run the tests and confirm the expected failure**

Run:

```powershell
npm test -- --runInBand __tests__/savedJobsStorage.test.ts
```

Expected: FAIL because `src/storage/savedJobsStorage.ts` does not exist.

- [ ] **Step 5: Implement the versioned storage adapter**

Create `src/storage/savedJobsStorage.ts`:

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@tinder-ihk/saved-jobs';
const STORAGE_VERSION = 1;

type SavedJobsPayload = {
  version: typeof STORAGE_VERSION;
  ids: string[];
};

function sanitizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(value.filter((id): id is string => typeof id === 'string'))];
}

export async function loadSavedJobIds(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('version' in parsed) ||
      parsed.version !== STORAGE_VERSION ||
      !('ids' in parsed)
    ) {
      return [];
    }
    return sanitizeIds(parsed.ids);
  } catch {
    return [];
  }
}

export async function saveSavedJobIds(ids: string[]): Promise<void> {
  const payload: SavedJobsPayload = {
    version: STORAGE_VERSION,
    ids: sanitizeIds(ids),
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
```

- [ ] **Step 6: Verify persistence tests pass**

Run:

```powershell
npm test -- --runInBand __tests__/savedJobsStorage.test.ts
```

Expected: PASS, three tests.

- [ ] **Step 7: Commit the persistence boundary**

```powershell
git add package.json package-lock.json jest.setup.js src/storage/savedJobsStorage.ts __tests__/savedJobsStorage.test.ts
git commit -m "feat: persist saved apprenticeship jobs"
```

---

### Task 2: English domain model and sample content

**Files:**

- Modify: `src/types.ts`
- Modify: `src/data/apprenticeships.ts`
- Create: `src/data/onboarding.ts`
- Create: `__tests__/data.test.ts`

**Interfaces:**

- Produces: `Apprenticeship`, `OnboardingQuestion`, `QuestionId`, and `OnboardingAnswers` types.
- Produces: `APPRENTICESHIPS: Apprenticeship[]` with six complete English jobs.
- Produces: `ONBOARDING_QUESTIONS: OnboardingQuestion[]` with exactly three questions.

- [ ] **Step 1: Write failing data-contract tests**

Create `__tests__/data.test.ts`:

```ts
import {APPRENTICESHIPS} from '../src/data/apprenticeships';
import {ONBOARDING_QUESTIONS} from '../src/data/onboarding';

test('ships complete English apprenticeship details', () => {
  expect(APPRENTICESHIPS).toHaveLength(6);
  for (const job of APPRENTICESHIPS) {
    expect(job.matchScore).toBeGreaterThanOrEqual(0);
    expect(job.matchScore).toBeLessThanOrEqual(100);
    expect(job.salaryProgression).toHaveLength(3);
    expect(job.traits.length).toBeGreaterThanOrEqual(3);
    expect(job.careerPaths.length).toBeGreaterThanOrEqual(3);
    expect(job.about.length).toBeGreaterThan(40);
    expect(job.nextStep.length).toBeGreaterThan(4);
  }
});

test('defines the three approved onboarding questions', () => {
  expect(ONBOARDING_QUESTIONS.map(question => question.id)).toEqual([
    'dirty-work',
    'team-size',
    'pressure',
  ]);
  expect(ONBOARDING_QUESTIONS.every(question => question.options.length >= 2)).toBe(true);
});
```

- [ ] **Step 2: Run the tests and confirm the expected failure**

Run:

```powershell
npm test -- --runInBand __tests__/data.test.ts
```

Expected: FAIL because the expanded fields and onboarding module do not exist.

- [ ] **Step 3: Expand the shared types**

Replace the apprenticeship definition in `src/types.ts` with:

```ts
export type SalaryStage = {
  label: string;
  amount: string;
};

export type Apprenticeship = {
  id: string;
  title: string;
  category: string;
  company: string;
  location: string;
  durationYears: number;
  image: string;
  matchScore: number;
  salaryRange: string;
  salaryMax: number;
  salaryProgression: SalaryStage[];
  about: string;
  training: {duration: string; school: string; pay: string};
  dayToDay: {setting: string; team: string; physical: string};
  traits: string[];
  careerPaths: string[];
  longTerm: string;
  qualifications: {language: string; schoolDegree: string};
  nextStep: string;
  deadline: string;
};

export type QuestionId = 'dirty-work' | 'team-size' | 'pressure';

export type AnswerOption = {id: string; label: string};

export type OnboardingQuestion = {
  id: QuestionId;
  answeredCount: string;
  prompt: string;
  options: AnswerOption[];
};

export type OnboardingAnswers = Partial<Record<QuestionId, string>>;
export type SwipeDirection = 'left' | 'right';
```

- [ ] **Step 4: Add the three exact onboarding definitions**

Create `src/data/onboarding.ts` with the three prompts and answer labels from the wireframes:

```ts
import type {OnboardingQuestion} from '../types';

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'dirty-work',
    answeredCount: '24k+ answered',
    prompt: 'How do you feel about getting dirty while you work?',
    options: [
      {id: 'bring-it', label: 'Bring it!'},
      {id: 'dont-mind', label: "I don't mind."},
      {id: 'no-thanks', label: 'No thanks…'},
    ],
  },
  {
    id: 'team-size',
    answeredCount: '75k+ answered',
    prompt: "What's your ideal team size?",
    options: [
      {id: 'one-on-one', label: 'One on one.'},
      {id: 'small-groups', label: 'Small groups preferably.'},
      {id: 'more-merrier', label: 'The more the merrier!'},
      {id: 'independent', label: "I'd rather work independently."},
    ],
  },
  {
    id: 'pressure',
    answeredCount: '67k+ answered',
    prompt: 'Quick! Do you work well under pressure?',
    options: [
      {id: 'yes', label: 'Yes!'},
      {id: 'no', label: 'Absolutely not.'},
    ],
  },
];
```

- [ ] **Step 5: Replace sample data with six complete English entries**

Populate `APPRENTICESHIPS` for these records, using complete values for every field in the type:

| ID | Title | Category | Match | Salary | Training | Next step |
| --- | --- | --- | ---: | --- | --- | --- |
| `construction` | Construction Worker | Interior construction | 78 | €47k–€53k | 2 years | Request a trial placement |
| `media-design` | Media Designer | Digital and print | 71 | €40k–€72k | 3 years | Build a design portfolio |
| `hotel-specialist` | Hotel Specialist | Hospitality | 69 | €41k–€55k | 3 years | Contact the training hotel |
| `app-development` | Application Developer | Information technology | 86 | €48k–€68k | 3 years | Complete a coding challenge |
| `mechatronics` | Mechatronics Technician | Engineering | 82 | €46k–€62k | 3.5 years | Book a workshop tour |
| `logistics` | Logistics Specialist | Supply chain | 74 | €39k–€51k | 3 years | Attend the information day |

Use ISO deadline values between `2026-09-15` and `2026-12-01`, three salary stages per record, at least three traits, at least three career paths, and real English descriptions of at least two sentences. Keep the existing deterministic Picsum URLs so no new image asset dependency is introduced.

- [ ] **Step 6: Run data tests, typecheck, and commit**

Run:

```powershell
npm test -- --runInBand __tests__/data.test.ts
npm run typecheck
```

Expected: both commands PASS.

Commit:

```powershell
git add src/types.ts src/data/apprenticeships.ts src/data/onboarding.ts __tests__/data.test.ts
git commit -m "feat: add English apprenticeship content"
```

---

### Task 3: Onboarding screen

**Files:**

- Create: `src/components/ui/Buttons.tsx`
- Create: `src/components/OnboardingScreen.tsx`
- Create: `__tests__/OnboardingScreen.test.tsx`
- Modify: `src/theme.ts`

**Interfaces:**

- `PrimaryButton({label, onPress, disabled?, accessibilityLabel?})`
- `SecondaryButton({label, onPress, accessibilityLabel?})`
- `OnboardingScreen({question, step, totalSteps, selectedAnswer, onSelectAnswer, onContinue, onSkip})`

- [ ] **Step 1: Write failing onboarding interaction tests**

Create `__tests__/OnboardingScreen.test.tsx`:

```tsx
import {fireEvent, render} from '@testing-library/react-native';
import OnboardingScreen from '../src/components/OnboardingScreen';
import {ONBOARDING_QUESTIONS} from '../src/data/onboarding';

test('shows progress and keeps Continue disabled until an answer is selected', async () => {
  const onSelectAnswer = jest.fn();
  const onContinue = jest.fn();
  const screen = await render(
    <OnboardingScreen
      question={ONBOARDING_QUESTIONS[0]}
      step={0}
      totalSteps={3}
      selectedAnswer={undefined}
      onSelectAnswer={onSelectAnswer}
      onContinue={onContinue}
      onSkip={jest.fn()}
    />,
  );

  expect(screen.getByText('1 of 3')).toBeTruthy();
  expect(screen.getByRole('button', {name: 'Continue'}).props.accessibilityState).toEqual(
    expect.objectContaining({disabled: true}),
  );

  fireEvent.press(screen.getByRole('radio', {name: 'Bring it!'}));
  expect(onSelectAnswer).toHaveBeenCalledWith('bring-it');
});

test('emits continue and skip actions', async () => {
  const onContinue = jest.fn();
  const onSkip = jest.fn();
  const screen = await render(
    <OnboardingScreen
      question={ONBOARDING_QUESTIONS[0]}
      step={0}
      totalSteps={3}
      selectedAnswer="bring-it"
      onSelectAnswer={jest.fn()}
      onContinue={onContinue}
      onSkip={onSkip}
    />,
  );

  fireEvent.press(screen.getByRole('button', {name: 'Continue'}));
  fireEvent.press(screen.getByRole('button', {name: 'Skip question'}));
  expect(onContinue).toHaveBeenCalledTimes(1);
  expect(onSkip).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run the onboarding tests and confirm failure**

Run:

```powershell
npm test -- --runInBand __tests__/OnboardingScreen.test.tsx
```

Expected: FAIL because the screen and shared buttons do not exist.

- [ ] **Step 3: Add neutral/blue theme tokens and shared buttons**

Update `src/theme.ts` with these semantic tokens while retaining `spacing` and `radius` exports:

```ts
export const colors = {
  background: '#FFFFFF',
  surface: '#F3F4F6',
  surfaceStrong: '#E5E7EB',
  card: '#FFFFFF',
  cardBorder: '#E5E7EB',
  primary: '#2563EB',
  primarySoft: '#DBEAFE',
  onPrimary: '#FFFFFF',
  text: '#111827',
  textMuted: '#6B7280',
  textSubtle: '#9CA3AF',
  success: '#16794B',
  danger: '#C2413B',
  overlay: 'rgba(17, 24, 39, 0.42)',
  shadow: '#111827',
};
```

Implement `Buttons.tsx` with `Pressable`, a minimum height of 52, full-width layout, explicit button roles, pressed opacity, and disabled state that changes both color and accessibility state.

- [ ] **Step 4: Implement the phone-only onboarding screen**

Use `SafeAreaView`, a slim progress bar, `answeredCount`, the question prompt, radio-role answer rows with selected state, and a bottom action group. On short phone heights, place the content in a `ScrollView` while keeping actions reachable. Do not persist any answer inside this component.

- [ ] **Step 5: Verify onboarding tests and commit**

Run:

```powershell
npm test -- --runInBand __tests__/OnboardingScreen.test.tsx
npm run typecheck
```

Expected: PASS.

Commit:

```powershell
git add src/theme.ts src/components/ui/Buttons.tsx src/components/OnboardingScreen.tsx __tests__/OnboardingScreen.test.tsx
git commit -m "feat: add repeatable onboarding screens"
```

---

### Task 4: Discover card and controllable swipe deck

**Files:**

- Modify: `src/components/Card.tsx`
- Modify: `src/components/SwipeDeck.tsx`
- Create: `src/components/DiscoverScreen.tsx`
- Create: `src/components/AppHeader.tsx`
- Create: `src/components/ui/TagList.tsx`
- Create: `__tests__/SwipeDeck.test.tsx`

**Interfaces:**

- `Card({item, isSaved, onPress})`
- `SwipeDeck({data, savedIds, onSwipe, onOpenJob})`
- `DiscoverScreen({jobs, savedIds, onSwipe, onOpenJob, onOpenMenu})`

- [ ] **Step 1: Write failing deck-control tests**

Create `__tests__/SwipeDeck.test.tsx`:

```tsx
import {fireEvent, render} from '@testing-library/react-native';
import SwipeDeck from '../src/components/SwipeDeck';
import {APPRENTICESHIPS} from '../src/data/apprenticeships';

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

test('opens the active job and exposes equivalent reject and save buttons', async () => {
  const onSwipe = jest.fn();
  const onOpenJob = jest.fn();
  const screen = await render(
    <SwipeDeck
      data={APPRENTICESHIPS.slice(0, 2)}
      savedIds={[]}
      onSwipe={onSwipe}
      onOpenJob={onOpenJob}
    />,
  );

  fireEvent.press(screen.getByRole('button', {name: 'View Construction Worker details'}));
  expect(onOpenJob).toHaveBeenCalledWith(APPRENTICESHIPS[0]);

  fireEvent.press(screen.getByRole('button', {name: 'Save Construction Worker'}));
  jest.runAllTimers();
  expect(onSwipe).toHaveBeenCalledWith(APPRENTICESHIPS[0], 'right');
});
```

Add `beforeEach(() => jest.useFakeTimers())` and `afterEach(() => jest.useRealTimers())` so the swipe animation completes deterministically.

- [ ] **Step 2: Run the deck tests and confirm failure**

Run:

```powershell
npm test -- --runInBand __tests__/SwipeDeck.test.tsx
```

Expected: FAIL because the new props and buttons do not exist.

- [ ] **Step 3: Rebuild the card content from the approved wireframe hierarchy**

Render the real `expo-image` image in the dominant top area, with a fallback surface after `onError`. The lower surface renders title, salary, hardcoded match score, three traits, and a visible `Saved` label when `isSaved` is true. Wrap only the informational surface in an accessible details `Pressable` so action buttons do not also open details.

- [ ] **Step 4: Extend the deck with visible reject/save controls**

Keep the existing `Animated.ValueXY` and `PanResponder`. Add round, 52-point reject and save controls below the card content inside the top card wrapper. Both call the existing animated `forceSwipe` path so gesture and button behavior remain identical. Prevent the test from relying on raw pan responder events.

- [ ] **Step 5: Compose the Discover screen and phone header**

`AppHeader` renders the product name and a 44-point hamburger button made from three line views. `DiscoverScreen` composes the header, deck, and a one-line swipe hint. It passes all state and actions through narrow props without owning saved-job data.

- [ ] **Step 6: Verify deck behavior and commit**

Run:

```powershell
npm test -- --runInBand __tests__/SwipeDeck.test.tsx
npm run typecheck
```

Expected: PASS.

Commit:

```powershell
git add src/components/Card.tsx src/components/SwipeDeck.tsx src/components/DiscoverScreen.tsx src/components/AppHeader.tsx src/components/ui/TagList.tsx __tests__/SwipeDeck.test.tsx
git commit -m "feat: polish apprenticeship discovery deck"
```

---

### Task 5: Full job-detail screen

**Files:**

- Create: `src/components/JobDetailScreen.tsx`
- Create: `__tests__/JobDetailScreen.test.tsx`

**Interfaces:**

- `JobDetailScreen({job, isSaved, onToggleSaved, onBack, onOpenMenu})`
- Consumes: `PrimaryButton`, `SecondaryButton`, `TagList`, `AppHeader`, and the complete `Apprenticeship` type.

- [ ] **Step 1: Write failing detail-screen tests**

Create `__tests__/JobDetailScreen.test.tsx`:

```tsx
import {fireEvent, render} from '@testing-library/react-native';
import JobDetailScreen from '../src/components/JobDetailScreen';
import {APPRENTICESHIPS} from '../src/data/apprenticeships';

jest.mock('expo-image', () => ({Image: 'Image'}));

test('renders all detail sections and saves the job', async () => {
  const onToggleSaved = jest.fn();
  const job = APPRENTICESHIPS[0];
  const screen = await render(
    <JobDetailScreen
      job={job}
      isSaved={false}
      onToggleSaved={onToggleSaved}
      onBack={jest.fn()}
      onOpenMenu={jest.fn()}
    />,
  );

  expect(screen.getByText('Salary progression')).toBeTruthy();
  expect(screen.getByText('About')).toBeTruthy();
  expect(screen.getByText('Training')).toBeTruthy();
  expect(screen.getByText('Day to day')).toBeTruthy();
  expect(screen.getByText('Career paths')).toBeTruthy();
  expect(screen.getByText('Qualifications')).toBeTruthy();

  fireEvent.press(screen.getByRole('button', {name: 'Add Construction Worker to saved jobs'}));
  expect(onToggleSaved).toHaveBeenCalledWith(job);
});

test('offers removal when the job is already saved', async () => {
  const screen = await render(
    <JobDetailScreen
      job={APPRENTICESHIPS[0]}
      isSaved
      onToggleSaved={jest.fn()}
      onBack={jest.fn()}
      onOpenMenu={jest.fn()}
    />,
  );
  expect(screen.getByRole('button', {name: 'Remove Construction Worker from saved jobs'})).toBeTruthy();
});
```

- [ ] **Step 2: Run the detail tests and confirm failure**

Run:

```powershell
npm test -- --runInBand __tests__/JobDetailScreen.test.tsx
```

Expected: FAIL because `JobDetailScreen` does not exist.

- [ ] **Step 3: Implement the dense scrollable detail layout**

Build a `ScrollView` that renders the image and summary first, then salary-stage tiles and consistent neutral section cards. Use a two-column key/value row helper defined at module scope, not as a component nested inside `JobDetailScreen`. Use `TagList` for traits and career paths. Place full-width save/remove and back controls after the sections with bottom safe-area padding.

- [ ] **Step 4: Verify detail tests and commit**

Run:

```powershell
npm test -- --runInBand __tests__/JobDetailScreen.test.tsx
npm run typecheck
```

Expected: PASS.

Commit:

```powershell
git add src/components/JobDetailScreen.tsx __tests__/JobDetailScreen.test.tsx
git commit -m "feat: add apprenticeship detail view"
```

---

### Task 6: Saved-jobs portfolio, sorting, and sharing

**Files:**

- Create: `src/components/SavedJobsScreen.tsx`
- Create: `__tests__/SavedJobsScreen.test.tsx`

**Interfaces:**

- `type SavedSort = 'match' | 'salary' | 'deadline'`
- `sortSavedJobs(jobs: Apprenticeship[], sort: SavedSort): Apprenticeship[]`
- `buildPortfolioSummary(jobs: Apprenticeship[]): string`
- `SavedJobsScreen({jobs, onOpenJob, onRemoveJob, onDiscover, onOpenMenu})`

- [ ] **Step 1: Write failing portfolio tests**

Create `__tests__/SavedJobsScreen.test.tsx`:

```tsx
import {fireEvent, render} from '@testing-library/react-native';
import {Share} from 'react-native';
import SavedJobsScreen, {
  buildPortfolioSummary,
  sortSavedJobs,
} from '../src/components/SavedJobsScreen';
import {APPRENTICESHIPS} from '../src/data/apprenticeships';

jest.mock('expo-image', () => ({Image: 'Image'}));

test('sorts jobs by hardcoded match, salary, and deadline', () => {
  const jobs = APPRENTICESHIPS.slice(0, 3);
  expect(sortSavedJobs(jobs, 'match')[0].matchScore).toBe(
    Math.max(...jobs.map(job => job.matchScore)),
  );
  expect(sortSavedJobs(jobs, 'salary')[0].salaryMax).toBe(
    Math.max(...jobs.map(job => job.salaryMax)),
  );
  expect(sortSavedJobs(jobs, 'deadline')[0].deadline).toBe(
    jobs.map(job => job.deadline).sort()[0],
  );
});

test('builds and shares a real text portfolio', async () => {
  const jobs = APPRENTICESHIPS.slice(0, 2);
  expect(buildPortfolioSummary(jobs)).toContain(jobs[0].title);
  jest.spyOn(Share, 'share').mockResolvedValue({action: Share.sharedAction});
  const screen = await render(
    <SavedJobsScreen
      jobs={jobs}
      onOpenJob={jest.fn()}
      onRemoveJob={jest.fn()}
      onDiscover={jest.fn()}
      onOpenMenu={jest.fn()}
    />,
  );
  fireEvent.press(screen.getByRole('button', {name: 'Share portfolio'}));
  expect(Share.share).toHaveBeenCalledWith(
    expect.objectContaining({message: expect.stringContaining(jobs[0].title)}),
  );
});

test('renders an actionable empty state', async () => {
  const onDiscover = jest.fn();
  const screen = await render(
    <SavedJobsScreen
      jobs={[]}
      onOpenJob={jest.fn()}
      onRemoveJob={jest.fn()}
      onDiscover={onDiscover}
      onOpenMenu={jest.fn()}
    />,
  );
  fireEvent.press(screen.getByRole('button', {name: 'Discover jobs'}));
  expect(onDiscover).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run the portfolio tests and confirm failure**

Run:

```powershell
npm test -- --runInBand __tests__/SavedJobsScreen.test.tsx
```

Expected: FAIL because `SavedJobsScreen` does not exist.

- [ ] **Step 3: Implement pure sorting and portfolio-summary helpers**

Return copied arrays with `toSorted` unavailable in some React Native runtimes, so use `[...jobs].sort(...)`. Match and salary sort descending; deadline sorts ascending. Format the share message with a title and one block per job containing title, salary, duration, match, and next step.

- [ ] **Step 4: Implement the saved-jobs screen**

Render the wireframe-derived **Your picks** heading and saved count, three accessible sort chips with selected state, compact pressable job rows, a per-row remove button, and the **Share Portfolio** action. The zero-job path renders explanatory copy and **Discover jobs** without inactive filters or share controls.

- [ ] **Step 5: Verify portfolio tests and commit**

Run:

```powershell
npm test -- --runInBand __tests__/SavedJobsScreen.test.tsx
npm run typecheck
```

Expected: PASS.

Commit:

```powershell
git add src/components/SavedJobsScreen.tsx __tests__/SavedJobsScreen.test.tsx
git commit -m "feat: add saved jobs portfolio"
```

---

### Task 7: Root application flow and menu integration

**Files:**

- Create: `src/components/AppMenu.tsx`
- Modify: `src/App.tsx`
- Modify: `__tests__/App.test.tsx`

**Interfaces:**

- `type AppScreen = {name: 'onboarding'} | {name: 'discover'} | {name: 'details'; jobId: string; returnTo: 'discover' | 'saved'} | {name: 'saved'}`
- `AppMenu({visible, savedCount, onClose, onDiscover, onSavedJobs, onRetake, onClearSaved})`
- Consumes all screens, `loadSavedJobIds`, and `saveSavedJobIds`.

- [ ] **Step 1: Replace the smoke test with failing end-to-end component tests**

Update `__tests__/App.test.tsx` to mock `expo-image`, AsyncStorage, and animation timers, then cover these exact paths:

```tsx
test('shows onboarding on every mount even when saved jobs exist', async () => {
  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 1, ids: ['construction']}),
  );
  const first = await render(<App />);
  expect(first.getByText('How do you feel about getting dirty while you work?')).toBeTruthy();
  first.unmount();
  const second = await render(<App />);
  expect(second.getByText('How do you feel about getting dirty while you work?')).toBeTruthy();
});

test('completes onboarding, saves a job, and opens it from Saved Jobs', async () => {
  const screen = await render(<App />);
  for (let step = 0; step < 3; step += 1) {
    fireEvent.press(screen.getByRole('button', {name: 'Skip question'}));
  }
  expect(screen.getByText('Discover your fit')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', {name: 'Save Construction Worker'}));
  jest.runAllTimers();
  fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  fireEvent.press(screen.getByRole('button', {name: /Saved Jobs/}));
  expect(await screen.findByText('Your picks')).toBeTruthy();
  expect(screen.getByText('Construction Worker')).toBeTruthy();
});

test('retakes onboarding without clearing saved jobs', async () => {
  const screen = await render(<App />);
  fireEvent.press(screen.getByRole('button', {name: 'Skip question'}));
  fireEvent.press(screen.getByRole('button', {name: 'Skip question'}));
  fireEvent.press(screen.getByRole('button', {name: 'Skip question'}));
  fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  fireEvent.press(screen.getByRole('button', {name: 'Retake Questionnaire'}));
  expect(screen.getByText('1 of 3')).toBeTruthy();
});
```

- [ ] **Step 2: Run the app tests and confirm failure**

Run:

```powershell
npm test -- --runInBand __tests__/App.test.tsx
```

Expected: FAIL because onboarding, menu, persistence integration, and screen routing are absent.

- [ ] **Step 3: Implement the functional modal menu**

Use React Native `Modal` with a dimmed dismissible backdrop and a right-side phone drawer. Render four real actions: Discover, `Saved Jobs (N)`, Retake Questionnaire, and Clear Saved Jobs. Disable Clear only when `savedCount` is zero, with accessibility state. Closing or selecting any navigation item hides the modal.

- [ ] **Step 4: Implement the typed root screen controller**

Initialize `screen` to `{name: 'onboarding'}`, `questionIndex` to `0`, and answers to `{}` on every component mount. Load saved IDs in an effect without changing the active onboarding screen. Derive saved jobs by filtering `APPRENTICESHIPS` through a `Set` of saved IDs.

For save, remove, and clear actions, update local state optimistically, call `saveSavedJobIds`, and restore the previous IDs with an English error banner if the write rejects. Use this confirmation before clearing; unknown stored IDs never render:

```ts
Alert.alert(
  'Clear saved jobs?',
  'This removes every job from your portfolio.',
  [
    {text: 'Cancel', style: 'cancel'},
    {text: 'Clear', style: 'destructive', onPress: clearSavedJobs},
  ],
);
```

Onboarding Continue and Skip increment the question index until the third question, then set the screen to Discover. Retake resets question index and answers but leaves saved IDs intact.

- [ ] **Step 5: Verify root integration and the full automated suite**

Run:

```powershell
npm test -- --runInBand
npm run typecheck
npm run lint
```

Expected: all tests, typecheck, and lint PASS.

- [ ] **Step 6: Commit the integrated flow**

```powershell
git add src/App.tsx src/components/AppMenu.tsx __tests__/App.test.tsx
git commit -m "feat: connect onboarding discovery and portfolio"
```

---

### Task 8: Documentation, browser verification, and wireframe fidelity pass

**Files:**

- Modify: `README.md`
- Modify only if verification finds a mismatch: affected source or test files from Tasks 3–7.
- Do not commit screenshots, browser traces, or temporary test scripts.

**Interfaces:**

- Verifies the complete phone flow at Expo's local web URL.
- Produces no new runtime interface.

- [ ] **Step 1: Update project documentation**

Document the launch-on-every-start onboarding behavior, English local sample data, persistent Saved Jobs, portfolio sharing, and these commands: `npm start`, `npm run web`, `npm test`, `npm run typecheck`, and `npm run lint`. Update the project tree for the new screens and storage module.

- [ ] **Step 2: Run the complete static verification suite**

Run:

```powershell
npm test -- --runInBand
npm run typecheck
npm run lint
```

Expected: every command exits with code 0.

- [ ] **Step 3: Start Expo web for rendered QA**

Run the repo's existing web script on an available localhost port:

```powershell
npm run web
```

Record the exact URL printed by Expo. Keep the process running for the browser checks.

- [ ] **Step 4: Verify the primary phone interaction path in the in-app browser**

The flow under test is: fresh launch → skip or answer all three questions → Discover → save Construction Worker → menu → Saved Jobs → open Construction Worker details → remove it → return to the empty Saved Jobs state.

At a 390×844 viewport, verify:

1. URL and title identify the intended Expo app.
2. Onboarding, Discover, Job Details, and Saved Jobs are nonblank.
3. No Expo, Metro, React, or Webpack error overlay appears.
4. Console has no relevant warnings or errors.
5. Selected radio state, progress, swipe buttons, menu, saved count, detail action, sorting chips, share action, and removal all update visible state.
6. Top and bottom safe areas do not clip content.

Also verify a smaller 375×667 phone viewport for reachable onboarding actions and scrollable job details.

- [ ] **Step 5: Capture and inspect fidelity screenshots**

Capture non-full-page screenshots for onboarding question one and Discover at 390×844, plus full-page or scrolled evidence for Job Details and Saved Jobs. Inspect each with `view_image` and compare these points to the accepted wireframes:

1. Large image-to-information ratio on Discover.
2. Title, salary, and match score hierarchy.
3. Single-column question layout with fixed-looking bottom actions.
4. Dense neutral section cards on Job Details.
5. Compact saved-job rows and sort chips.
6. Hamburger placement and safe-area spacing.

Fix any material clipping, overflow, inactive controls, placeholder surfaces, unreadable copy, or hierarchy drift, then repeat the exact browser path and screenshots.

- [ ] **Step 6: Run final verification after fidelity fixes**

Run:

```powershell
npm test -- --runInBand
npm run typecheck
npm run lint
git diff --check
git status --short
```

Expected: tests, typecheck, lint, and whitespace checks PASS; status contains only the intended implementation and documentation changes.

- [ ] **Step 7: Commit the verified result**

```powershell
git add README.md src __tests__ package.json package-lock.json
git commit -m "docs: document and verify the complete phone flow"
```

Do not create an empty commit if README and fidelity fixes were already included in earlier commits.
