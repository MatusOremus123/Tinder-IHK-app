# App Content and Profile Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the existing phone-only apprenticeship app to eight work-preference questions, ten complete job profiles, a read-only hardcoded profile screen, and accessible save/remove confirmations without changing the approved design system.

**Architecture:** Keep the existing typed application-level screen controller and local data modules. Add one profile data module, one focused profile screen, and one reusable transient-feedback component; extend the existing root state only for Profile navigation and action feedback. Saved job IDs remain the only persisted user state.

**Tech Stack:** Expo SDK 54, React Native 0.81, React 19, TypeScript, AsyncStorage, Expo Image, Expo Vector Icons, Jest, and React Native Testing Library.

## Global Constraints

- Preserve the current screen hierarchy, visual tokens, imagery treatment, typography, card anatomy, hamburger-menu pattern, and portrait phone layout.
- Keep all visible copy in English.
- Keep all added jobs, questions, and personal details local and hardcoded.
- Show onboarding on every fresh launch and keep answers in memory for the current session only.
- Keep match percentages hardcoded and independent of questionnaire answers.
- Persist only saved-job identifiers with the existing version-1 AsyncStorage payload.
- Do not add authentication, profile editing, a backend, bottom navigation, notifications, recent activity, or a new navigation dependency.
- Reuse the existing white `#FFFFFF`, neutral-gray, near-black, and blue `#2563EB` palette.
- Verify both 390×844 and 375×667 phone viewports; do not introduce tablet or desktop layouts.

---

## File Map

- Modify `src/types.ts`: expand `QuestionId`; add `ProfileData` and `ActionFeedback` types.
- Modify `src/data/onboarding.ts`: define all eight work-preference questions.
- Modify `src/data/apprenticeships.ts`: add four complete job profiles.
- Create `src/data/profile.ts`: export the hardcoded read-only personal profile.
- Create `src/components/ProfileScreen.tsx`: render identity, live counts, background, and preference chips.
- Create `src/components/ui/ActionToast.tsx`: render accessible save/remove confirmation feedback.
- Modify `src/components/AppMenu.tsx`: add the Profile destination.
- Modify `src/App.tsx`: connect Profile, live counts, persistence-aware feedback, and timer cleanup.
- Modify `__tests__/data.test.ts`: verify eight questions, ten complete jobs, unique IDs, and profile data.
- Modify `__tests__/App.test.tsx`: update the onboarding helper and cover Profile and persistence-aware feedback.
- Create `__tests__/ProfileScreen.test.tsx`: verify the read-only profile screen contract.
- Create `__tests__/ActionToast.test.tsx`: verify feedback copy, icon kind, and accessibility.
- Modify `README.md`: document the expanded app flow and file map.

---

### Task 1: Expand the Work-Preference Questionnaire

**Files:**
- Modify: `src/types.ts`
- Modify: `src/data/onboarding.ts`
- Modify: `__tests__/data.test.ts`
- Modify: `__tests__/App.test.tsx`

**Interfaces:**
- Consumes: existing `OnboardingQuestion`, `OnboardingAnswers`, and `OnboardingScreen` contracts.
- Produces: `QuestionId` with eight literal IDs and `ONBOARDING_QUESTIONS` with eight ordered definitions.

- [ ] **Step 1: Write the failing data and integration expectations**

Replace the onboarding data assertion in `__tests__/data.test.ts` with:

```ts
test('defines the eight approved onboarding questions in order', () => {
  expect(ONBOARDING_QUESTIONS.map(question => question.id)).toEqual([
    'dirty-work',
    'team-size',
    'pressure',
    'work-setting',
    'satisfying-work',
    'screen-time',
    'work-rhythm',
    'work-impact',
  ]);

  expect(new Set(ONBOARDING_QUESTIONS.map(question => question.id)).size).toBe(8);
  expect(
    ONBOARDING_QUESTIONS.every(question => question.options.length >= 2),
  ).toBe(true);
});
```

Change `finishOnboardingBySkipping` in `__tests__/App.test.tsx` so it advances through the data-driven total:

```ts
async function finishOnboardingBySkipping(
  screen: Awaited<ReturnType<typeof render>>,
) {
  for (let step = 0; step < 8; step += 1) {
    await fireEvent.press(
      screen.getByRole('button', {name: 'Skip question'}),
    );
  }
}
```

Change the retake assertion from `1 of 3` to `1 of 8` and add this progression test:

```ts
test('shows all eight onboarding steps before opening Discover', async () => {
  const screen = await render(<App />);

  for (let step = 1; step <= 8; step += 1) {
    expect(screen.getByText(`${step} of 8`)).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', {name: 'Skip question'}),
    );
  }

  expect(screen.getByText('Discover your fit')).toBeTruthy();
});

test('accepts an answer on a new work-preference question', async () => {
  const screen = await render(<App />);

  for (let step = 0; step < 3; step += 1) {
    await fireEvent.press(
      screen.getByRole('button', {name: 'Skip question'}),
    );
  }

  expect(
    screen.getByText('Where would you most like to spend your workday?'),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', {name: 'Mostly outdoors.'}));
  await fireEvent.press(screen.getByRole('button', {name: 'Continue'}));

  expect(
    screen.getByText('What kind of work sounds most satisfying?'),
  ).toBeTruthy();
});
```

- [ ] **Step 2: Run the focused tests and verify failure**

Run:

```bash
npm test -- --runInBand __tests__/data.test.ts __tests__/App.test.tsx
```

Expected: FAIL because only three question IDs exist, progress still reports three steps, and the skip helper attempts to press a missing onboarding action after Discover opens.

- [ ] **Step 3: Expand the question ID union**

Replace `QuestionId` in `src/types.ts` with:

```ts
export type QuestionId =
  | 'dirty-work'
  | 'team-size'
  | 'pressure'
  | 'work-setting'
  | 'satisfying-work'
  | 'screen-time'
  | 'work-rhythm'
  | 'work-impact';
```

- [ ] **Step 4: Add the five approved questions**

Append these definitions to `ONBOARDING_QUESTIONS` after `pressure` in `src/data/onboarding.ts`:

```ts
{
  id: 'work-setting',
  answeredCount: '51k+ answered',
  prompt: 'Where would you most like to spend your workday?',
  options: [
    {id: 'outdoors', label: 'Mostly outdoors.'},
    {id: 'workshop-site', label: 'In a workshop or on a job site.'},
    {id: 'office-studio', label: 'In an office or studio.'},
    {id: 'setting-mix', label: 'A mix of different places.'},
  ],
},
{
  id: 'satisfying-work',
  answeredCount: '63k+ answered',
  prompt: 'What kind of work sounds most satisfying?',
  options: [
    {id: 'build-fix', label: 'Building or fixing something.'},
    {id: 'create', label: 'Creating something original.'},
    {id: 'technical-problems', label: 'Solving technical problems.'},
    {id: 'organize-help', label: 'Organizing and helping people.'},
  ],
},
{
  id: 'screen-time',
  answeredCount: '42k+ answered',
  prompt: 'How much of your day would you like to spend on a computer?',
  options: [
    {id: 'screen-most-day', label: 'Most of the day.'},
    {id: 'screen-useful-tool', label: 'Only when it is a useful tool.'},
    {id: 'screen-minimal', label: 'As little as possible.'},
  ],
},
{
  id: 'work-rhythm',
  answeredCount: '58k+ answered',
  prompt: 'What kind of work rhythm suits you best?',
  options: [
    {id: 'clear-routine', label: 'A clear and predictable routine.'},
    {id: 'balanced-rhythm', label: 'A balance of routine and variety.'},
    {id: 'new-challenges', label: 'New challenges all the time.'},
  ],
},
{
  id: 'work-impact',
  answeredCount: '47k+ answered',
  prompt: 'What would you most like your work to achieve?',
  options: [
    {id: 'help-customers', label: 'Help customers directly.'},
    {id: 'support-team', label: 'Support a team.'},
    {id: 'improve-community', label: 'Improve the community.'},
    {id: 'make-useful-things', label: 'Make useful things.'},
  ],
},
```

- [ ] **Step 5: Run the focused and onboarding component tests**

Run:

```bash
npm test -- --runInBand __tests__/data.test.ts __tests__/App.test.tsx __tests__/OnboardingScreen.test.tsx
```

Expected: PASS. The existing responsive progress segments should render eight items without component changes.

- [ ] **Step 6: Commit the questionnaire expansion**

```bash
git add src/types.ts src/data/onboarding.ts __tests__/data.test.ts __tests__/App.test.tsx
git commit -m "feat: expand work preference onboarding"
```

---

### Task 2: Add Four Complete Apprenticeship Profiles

**Files:**
- Modify: `src/data/apprenticeships.ts`
- Modify: `__tests__/data.test.ts`

**Interfaces:**
- Consumes: the existing `Apprenticeship` type and current Discover, Job Details, Saved Jobs, sort, share, and storage-ID consumers.
- Produces: `APPRENTICESHIPS` with ten unique complete records, including IDs `electrician`, `automotive-technician`, `it-specialist`, and `office-management`.

- [ ] **Step 1: Tighten the failing data test**

Replace the first data test with:

```ts
test('ships ten complete English apprenticeship profiles', () => {
  expect(APPRENTICESHIPS).toHaveLength(10);
  expect(new Set(APPRENTICESHIPS.map(job => job.id)).size).toBe(10);
  expect(APPRENTICESHIPS.map(job => job.id)).toEqual(
    expect.arrayContaining([
      'electrician',
      'automotive-technician',
      'it-specialist',
      'office-management',
    ]),
  );

  for (const job of APPRENTICESHIPS) {
    expect(job.matchScore).toBeGreaterThanOrEqual(0);
    expect(job.matchScore).toBeLessThanOrEqual(100);
    expect(job.salaryProgression).toHaveLength(3);
    expect(job.traits.length).toBeGreaterThanOrEqual(3);
    expect(job.careerPaths.length).toBeGreaterThanOrEqual(3);
    expect(job.about.length).toBeGreaterThan(80);
    expect(job.nextStep.length).toBeGreaterThan(4);
    expect(job.deadline).toMatch(/^2026-\d{2}-\d{2}$/);
  }
});
```

- [ ] **Step 2: Run the data test and verify failure**

Run:

```bash
npm test -- --runInBand __tests__/data.test.ts
```

Expected: FAIL with received length 6 and the four required IDs missing.

- [ ] **Step 3: Append the four complete local records**

Append these objects to `APPRENTICESHIPS` in `src/data/apprenticeships.ts`:

```ts
{
  id: 'electrician',
  title: 'Electrician',
  category: 'Electrical systems',
  company: 'Voltwerk Berlin GmbH',
  location: 'Berlin',
  durationYears: 3.5,
  image:
    'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=85',
  matchScore: 84,
  salaryRange: '€44k–€61k',
  salaryMax: 61000,
  salaryProgression: [
    {label: 'Year 1', amount: '€1,050 / month'},
    {label: 'Year 4', amount: '€1,350 / month'},
    {label: 'After training', amount: '€44k–€61k'},
  ],
  blurb: 'Install and maintain safe electrical systems in real buildings.',
  about:
    'Electricians install, test, and repair the systems that power homes, offices, and industrial sites. You learn to read plans, route cables, connect equipment, measure circuits, and follow strict safety standards.',
  training: {
    duration: '3.5 years',
    school: 'OSZ Elektrotechnik Berlin',
    pay: '€1,050–€1,350 per month',
  },
  dayToDay: {
    setting: 'Buildings, workshops, and job sites',
    team: 'Technical crew, 2–6 people',
    physical: 'Medium',
  },
  tags: ['Hands on', 'Technical', 'Precise'],
  traits: ['Hands on', 'Technical', 'Precise', 'Safety focused'],
  careerPaths: ['Building systems', 'Solar power', 'Automation', 'Maintenance'],
  longTerm: 'Master electrician, project supervisor, or business owner',
  qualifications: {
    language: 'German B2',
    schoolDegree: 'Intermediate secondary certificate',
  },
  nextStep: 'Visit the electrical workshop',
  deadline: '2026-09-28',
},
{
  id: 'automotive-technician',
  title: 'Automotive Technician',
  category: 'Vehicle technology',
  company: 'Hauptstadt Mobility',
  location: 'Berlin',
  durationYears: 3.5,
  image:
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=85',
  matchScore: 79,
  salaryRange: '€43k–€58k',
  salaryMax: 58000,
  salaryProgression: [
    {label: 'Year 1', amount: '€1,000 / month'},
    {label: 'Year 4', amount: '€1,300 / month'},
    {label: 'After training', amount: '€43k–€58k'},
  ],
  blurb: 'Diagnose, service, and repair modern cars and electric vehicles.',
  about:
    'Automotive technicians combine mechanical skill with digital diagnostics to keep vehicles safe and reliable. You inspect engines, brakes, electronics, and electric drive systems while learning structured fault finding.',
  training: {
    duration: '3.5 years',
    school: 'Max-Bill-Schule Berlin',
    pay: '€1,000–€1,300 per month',
  },
  dayToDay: {
    setting: 'Service workshop and test area',
    team: 'Workshop crew, 4–10 people',
    physical: 'Medium to high',
  },
  tags: ['Hands on', 'Vehicles', 'Problem solving'],
  traits: ['Hands on', 'Technical', 'Problem solving', 'Detail focused'],
  careerPaths: ['Diagnostics', 'Electric vehicles', 'Service lead', 'Motorsport'],
  longTerm: 'Master technician, workshop manager, or vehicle specialist',
  qualifications: {
    language: 'German B2',
    schoolDegree: 'Lower secondary certificate',
  },
  nextStep: 'Book a workshop trial day',
  deadline: '2026-10-12',
},
{
  id: 'it-specialist',
  title: 'IT Specialist',
  category: 'IT infrastructure',
  company: 'Network Works GmbH',
  location: 'Cologne',
  durationYears: 3,
  image:
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85',
  matchScore: 88,
  salaryRange: '€49k–€70k',
  salaryMax: 70000,
  salaryProgression: [
    {label: 'Year 1', amount: '€1,100 / month'},
    {label: 'Year 3', amount: '€1,320 / month'},
    {label: 'After training', amount: '€49k–€70k'},
  ],
  blurb: 'Build, secure, and support the systems that keep teams connected.',
  about:
    'IT specialists plan and maintain networks, devices, cloud services, and user accounts. You solve support requests, automate routine work, document systems, and help protect company technology from failure and attack.',
  training: {
    duration: '3 years',
    school: 'Georg-Simon-Ohm Berufskolleg',
    pay: '€1,100–€1,320 per month',
  },
  dayToDay: {
    setting: 'Office, server rooms, and remote support',
    team: 'IT team, 4–8 people',
    physical: 'Low',
  },
  tags: ['Digital', 'Logical', 'Helpful'],
  traits: ['Digital', 'Logical', 'Helpful', 'Security minded'],
  careerPaths: ['Cloud support', 'Cybersecurity', 'Networks', 'IT consulting'],
  longTerm: 'Systems engineer, security specialist, or IT team lead',
  qualifications: {
    language: 'English B2 and German B2',
    schoolDegree: 'Intermediate secondary certificate',
  },
  nextStep: 'Complete the technical aptitude task',
  deadline: '2026-11-14',
},
{
  id: 'office-management',
  title: 'Office Management Assistant',
  category: 'Business administration',
  company: 'Spree Services Group',
  location: 'Berlin',
  durationYears: 3,
  image:
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85',
  matchScore: 76,
  salaryRange: '€38k–€52k',
  salaryMax: 52000,
  salaryProgression: [
    {label: 'Year 1', amount: '€980 / month'},
    {label: 'Year 3', amount: '€1,200 / month'},
    {label: 'After training', amount: '€38k–€52k'},
  ],
  blurb: 'Coordinate people, schedules, documents, and daily office work.',
  about:
    'Office management assistants keep organizations coordinated and responsive. You arrange appointments, prepare documents, communicate with customers and suppliers, support invoices, and organize information across teams.',
  training: {
    duration: '3 years',
    school: 'OSZ Bürowirtschaft Berlin',
    pay: '€980–€1,200 per month',
  },
  dayToDay: {
    setting: 'Office and reception areas',
    team: 'Business team, 5–15 people',
    physical: 'Low',
  },
  tags: ['Organized', 'People focused', 'Reliable'],
  traits: ['Organized', 'People focused', 'Reliable', 'Detail focused'],
  careerPaths: ['Team assistance', 'HR support', 'Finance', 'Office management'],
  longTerm: 'Office manager, executive assistant, or operations coordinator',
  qualifications: {
    language: 'German B2',
    schoolDegree: 'Intermediate secondary certificate',
  },
  nextStep: 'Join the company information session',
  deadline: '2026-12-08',
},
```

- [ ] **Step 4: Run data and existing feature regressions**

Run:

```bash
npm test -- --runInBand __tests__/data.test.ts __tests__/SwipeDeck.test.tsx __tests__/JobDetailScreen.test.tsx __tests__/SavedJobsScreen.test.tsx
```

Expected: PASS. The typed existing consumers should accept all four records without component changes.

- [ ] **Step 5: Commit the expanded job catalog**

```bash
git add src/data/apprenticeships.ts __tests__/data.test.ts
git commit -m "feat: add more apprenticeship profiles"
```

---

### Task 3: Build the Read-Only Profile Screen

**Files:**
- Modify: `src/types.ts`
- Create: `src/data/profile.ts`
- Create: `src/components/ProfileScreen.tsx`
- Create: `__tests__/ProfileScreen.test.tsx`
- Modify: `__tests__/data.test.ts`

**Interfaces:**
- Produces: `ProfileData`, `PROFILE`, and `ProfileScreen` with props `{profile, savedCount, answeredCount, totalQuestions, onOpenMenu}`.
- Consumes: `AppHeader`, `TagList`, safe-area primitives, and the existing theme tokens.

- [ ] **Step 1: Write the failing profile data and screen tests**

Add this assertion to `__tests__/data.test.ts` after importing `PROFILE`:

```ts
test('defines the approved hardcoded profile', () => {
  expect(PROFILE).toEqual({
    initials: 'AM',
    name: 'Alex Morgan',
    location: 'Berlin',
    status: 'Student',
    goal: 'Find a practical apprenticeship with room to grow.',
    education: 'Lower secondary certificate',
    language: 'German B2',
    preferences: [
      'Hands on',
      'Variety',
      'Team work',
      'Practical problem solving',
    ],
  });
});
```

Create `__tests__/ProfileScreen.test.tsx`:

```tsx
import {fireEvent, render} from '@testing-library/react-native';
import ProfileScreen from '../src/components/ProfileScreen';
import {PROFILE} from '../src/data/profile';

test('renders hardcoded identity and live app counts', async () => {
  const onOpenMenu = jest.fn();
  const screen = await render(
    <ProfileScreen
      profile={PROFILE}
      savedCount={3}
      answeredCount={6}
      totalQuestions={8}
      onOpenMenu={onOpenMenu}
    />,
  );

  expect(screen.getByText('Alex Morgan')).toBeTruthy();
  expect(screen.getByText('Berlin · Student')).toBeTruthy();
  expect(
    screen.getByText('Find a practical apprenticeship with room to grow.'),
  ).toBeTruthy();
  expect(screen.getByText('3')).toBeTruthy();
  expect(screen.getByText('6 of 8')).toBeTruthy();
  expect(screen.getByText('Lower secondary certificate')).toBeTruthy();
  expect(screen.getByText('German B2')).toBeTruthy();
  expect(screen.getByText('Practical problem solving')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  expect(onOpenMenu).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run the focused tests and verify failure**

Run:

```bash
npm test -- --runInBand __tests__/data.test.ts __tests__/ProfileScreen.test.tsx
```

Expected: FAIL because `ProfileData`, `PROFILE`, and `ProfileScreen` do not exist.

- [ ] **Step 3: Add the profile type and local data**

Add to `src/types.ts`:

```ts
export type ProfileData = {
  initials: string;
  name: string;
  location: string;
  status: string;
  goal: string;
  education: string;
  language: string;
  preferences: string[];
};
```

Create `src/data/profile.ts`:

```ts
import type {ProfileData} from '../types';

export const PROFILE: ProfileData = {
  initials: 'AM',
  name: 'Alex Morgan',
  location: 'Berlin',
  status: 'Student',
  goal: 'Find a practical apprenticeship with room to grow.',
  education: 'Lower secondary certificate',
  language: 'German B2',
  preferences: [
    'Hands on',
    'Variety',
    'Team work',
    'Practical problem solving',
  ],
};
```

- [ ] **Step 4: Implement the focused Profile screen**

Create `src/components/ProfileScreen.tsx` with this public structure:

```tsx
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ProfileData} from '../types';
import {colors, radius, spacing} from '../theme';
import AppHeader from './AppHeader';
import TagList from './ui/TagList';

type Props = {
  profile: ProfileData;
  savedCount: number;
  answeredCount: number;
  totalQuestions: number;
  onOpenMenu: () => void;
};

export default function ProfileScreen({
  profile,
  savedCount,
  answeredCount,
  totalQuestions,
  onOpenMenu,
}: Props) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Profile" onOpenMenu={onOpenMenu} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View
            accessible
            accessibilityLabel={`${profile.name}'s profile`}
            style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.initials}</Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.meta}>
            {profile.location} · {profile.status}
          </Text>
        </View>

        <View style={styles.overview}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{savedCount}</Text>
            <Text style={styles.statLabel}>Saved Jobs</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {answeredCount} of {totalQuestions}
            </Text>
            <Text style={styles.statLabel}>Questions Answered</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My goal</Text>
          <Text style={styles.body}>{profile.goal}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Background</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Education</Text>
            <Text style={styles.infoValue}>{profile.education}</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowLast]}>
            <Text style={styles.infoLabel}>Language</Text>
            <Text style={styles.infoValue}>{profile.language}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What I like</Text>
          <TagList items={profile.preferences} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

Use these exact style rules in the component:

- `safeArea`: flex 1 and `colors.background`.
- `content`: horizontal `spacing.md`, top `spacing.sm`, bottom `spacing.lg`.
- `identity`: centered with vertical padding `spacing.lg`.
- `avatar`: 76×76, circular, `colors.primarySoft`, centered; avatar text 24 px, weight 800, `colors.primary`.
- `name`: 27 px, weight 800, near-black, top margin `spacing.md`.
- `meta`: 14 px muted text, top margin `spacing.xs`.
- `overview`: horizontal row, minimum height 92, `colors.surface`, `radius.section`, and `spacing.md` padding.
- Each stat uses flex 1 and centered text; value 21 px weight 800; label 12 px muted with `spacing.xs` top margin.
- `divider`: one hairline wide, 48 px tall, `colors.surfaceStrong`.
- Each section uses `colors.surface`, `radius.section`, `spacing.md` padding, and `spacing.sm` top margin.
- Section titles use 13 px, weight 700, `colors.textMuted`, and `spacing.sm` bottom margin.
- Goal body uses 15 px/22 px line height.
- Background rows match the existing detail-screen info row layout with 44 px minimum height and one hairline divider; values align right.

- [ ] **Step 5: Run focused tests, typecheck, and lint**

Run:

```bash
npm test -- --runInBand __tests__/data.test.ts __tests__/ProfileScreen.test.tsx
npm run typecheck
npm run lint
```

Expected: all commands PASS.

- [ ] **Step 6: Commit the profile screen**

```bash
git add src/types.ts src/data/profile.ts src/components/ProfileScreen.tsx __tests__/ProfileScreen.test.tsx __tests__/data.test.ts
git commit -m "feat: add basic apprenticeship profile"
```

---

### Task 4: Add Accessible Action Feedback

**Files:**
- Modify: `src/types.ts`
- Create: `src/components/ui/ActionToast.tsx`
- Create: `__tests__/ActionToast.test.tsx`

**Interfaces:**
- Produces: `ActionFeedback = {id: number; kind: 'saved' | 'removed'; message: string}` and `ActionToast({feedback})`.
- Consumes: `Ionicons`, `useSafeAreaInsets`, and existing theme tokens.

- [ ] **Step 1: Write the failing ActionToast test**

Create `__tests__/ActionToast.test.tsx`:

```tsx
import {render} from '@testing-library/react-native';
import ActionToast from '../src/components/ui/ActionToast';

test.each([
  ['saved' as const, 'Construction Worker saved', 'Saved'],
  ['removed' as const, 'Construction Worker removed', 'Removed'],
])('renders accessible %s feedback', async (kind, message, label) => {
  const screen = await render(
    <ActionToast feedback={{id: 1, kind, message}} />,
  );

  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.getByLabelText(`${label}: ${message}`)).toBeTruthy();
});
```

- [ ] **Step 2: Run the test and verify failure**

Run:

```bash
npm test -- --runInBand __tests__/ActionToast.test.tsx
```

Expected: FAIL because the type and component do not exist.

- [ ] **Step 3: Add the feedback type**

Add to `src/types.ts`:

```ts
export type ActionFeedback = {
  id: number;
  kind: 'saved' | 'removed';
  message: string;
};
```

- [ ] **Step 4: Implement ActionToast**

Create `src/components/ui/ActionToast.tsx`:

```tsx
import {Ionicons} from '@expo/vector-icons';
import {Platform, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {ActionFeedback} from '../../types';
import {colors, radius, spacing} from '../../theme';

export default function ActionToast({feedback}: {feedback: ActionFeedback}) {
  const insets = useSafeAreaInsets();
  const isSaved = feedback.kind === 'saved';
  const accessibilityPrefix = isSaved ? 'Saved' : 'Removed';

  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityPrefix}: ${feedback.message}`}
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {bottom: Math.max(insets.bottom, spacing.md) + spacing.sm},
      ]}>
      <Ionicons
        name={isSaved ? 'checkmark-circle' : 'remove-circle-outline'}
        color={isSaved ? colors.primary : colors.onPrimary}
        size={22}
      />
      <Text style={styles.message}>{feedback.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 30,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.section,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.text,
    pointerEvents: 'none',
    ...Platform.select({
      web: {boxShadow: '0 5px 12px rgba(17, 24, 39, 0.18)'},
      default: {
        shadowColor: colors.shadow,
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 8,
      },
    }),
  },
  message: {
    flex: 1,
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
});
```

- [ ] **Step 5: Run the focused test, typecheck, and lint**

Run:

```bash
npm test -- --runInBand __tests__/ActionToast.test.tsx
npm run typecheck
npm run lint
```

Expected: all commands PASS and Expo Web receives no deprecated `pointerEvents` or shadow-prop warning from the component.

- [ ] **Step 6: Commit the feedback component**

```bash
git add src/types.ts src/components/ui/ActionToast.tsx __tests__/ActionToast.test.tsx
git commit -m "feat: add accessible action feedback"
```

---

### Task 5: Connect Profile Navigation and Live Counts

**Files:**
- Modify: `src/components/AppMenu.tsx`
- Modify: `src/App.tsx`
- Modify: `__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `PROFILE`, `ProfileScreen`, `ONBOARDING_QUESTIONS.length`, root `answers`, and root `savedIds`.
- Produces: a `{name: 'profile'}` screen destination and `AppMenu.onProfile: () => void`.

- [ ] **Step 1: Write the failing Profile navigation integration test**

Add to `__tests__/App.test.tsx`:

```tsx
test('opens Profile with hardcoded details and live counts', async () => {
  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 1, ids: ['construction']}),
  );
  const screen = await render(<App />);

  await fireEvent.press(screen.getByRole('radio', {name: 'Bring it!'}));
  await fireEvent.press(screen.getByRole('button', {name: 'Continue'}));
  for (let step = 1; step < 8; step += 1) {
    await fireEvent.press(
      screen.getByRole('button', {name: 'Skip question'}),
    );
  }

  await fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  await fireEvent.press(screen.getByRole('button', {name: 'Profile'}));

  expect(screen.getByText('Alex Morgan')).toBeTruthy();
  expect(screen.getByText('1 of 8')).toBeTruthy();
  expect(screen.getByText('1')).toBeTruthy();
  expect(screen.queryByText('Menu')).toBeNull();
});
```

- [ ] **Step 2: Run the integration test and verify failure**

Run:

```bash
npm test -- --runInBand __tests__/App.test.tsx
```

Expected: FAIL because the menu has no Profile button and the root has no Profile screen.

- [ ] **Step 3: Extend the menu contract and visible items**

Add `onProfile: () => void` to the `Props` type and destructuring in `src/components/AppMenu.tsx`. Insert this menu item after Saved Jobs and before Retake Questionnaire:

```tsx
<MenuItem label="Profile" onPress={onProfile} />
```

- [ ] **Step 4: Connect the root Profile destination**

In `src/App.tsx`:

1. Import `ProfileScreen` and `PROFILE`.
2. Add `| {name: 'profile'}` to `AppScreen`.
3. Derive the answered count:

```ts
const answeredCount = useMemo(
  () => Object.values(answers).filter(Boolean).length,
  [answers],
);
```

4. Render Profile before the Details branch:

```tsx
} else if (screen.name === 'profile') {
  activeScreen = (
    <ProfileScreen
      profile={PROFILE}
      savedCount={savedIds.length}
      answeredCount={answeredCount}
      totalQuestions={ONBOARDING_QUESTIONS.length}
      onOpenMenu={() => setMenuVisible(true)}
    />
  );
```

5. Pass this callback to `AppMenu`:

```tsx
onProfile={() => {
  setScreen({name: 'profile'});
  setMenuVisible(false);
}}
```

- [ ] **Step 5: Run profile, app, type, and lint verification**

Run:

```bash
npm test -- --runInBand __tests__/ProfileScreen.test.tsx __tests__/App.test.tsx
npm run typecheck
npm run lint
```

Expected: all commands PASS.

- [ ] **Step 6: Commit Profile navigation**

```bash
git add src/components/AppMenu.tsx src/App.tsx __tests__/App.test.tsx
git commit -m "feat: connect profile navigation"
```

---

### Task 6: Show Persistence-Aware Save and Remove Confirmations

**Files:**
- Modify: `src/App.tsx`
- Modify: `__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `ActionFeedback`, `ActionToast`, `saveSavedJobIds`, and existing optimistic saved-ID state.
- Produces: save/remove feedback only after successful persistence, replacement timing keyed by feedback ID, and automatic dismissal after 2,500 ms.

- [ ] **Step 1: Write failing success, replacement, dismissal, and failure tests**

Add these tests to `__tests__/App.test.tsx`:

```tsx
test('confirms a saved job after persistence and dismisses the message', async () => {
  jest.useFakeTimers();
  const screen = await render(<App />);
  await finishOnboardingBySkipping(screen);

  await fireEvent.press(
    screen.getByRole('button', {name: 'Save Construction Worker'}),
  );
  await act(async () => {
    jest.advanceTimersByTime(250);
    await Promise.resolve();
  });

  expect(screen.getByText('Construction Worker saved')).toBeTruthy();

  await act(async () => {
    jest.advanceTimersByTime(2500);
  });
  expect(screen.queryByText('Construction Worker saved')).toBeNull();
});

test('replaces save feedback with a later removal message', async () => {
  jest.useFakeTimers();
  const screen = await render(<App />);
  await finishOnboardingBySkipping(screen);

  await fireEvent.press(
    screen.getByRole('button', {name: 'Save Construction Worker'}),
  );
  await act(async () => {
    jest.advanceTimersByTime(250);
    await Promise.resolve();
  });
  expect(screen.getByText('Construction Worker saved')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  await fireEvent.press(
    screen.getByRole('button', {name: 'Saved Jobs (1)'}),
  );
  await fireEvent.press(
    screen.getByRole('button', {name: 'Open Construction Worker details'}),
  );
  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Remove Construction Worker from saved jobs',
    }),
  );
  await act(async () => {
    await Promise.resolve();
  });

  expect(screen.queryByText('Construction Worker saved')).toBeNull();
  expect(screen.getByText('Construction Worker removed')).toBeTruthy();
});

test('shows storage failure without a false success message', async () => {
  jest.useFakeTimers();
  const setItem = jest
    .spyOn(AsyncStorage, 'setItem')
    .mockRejectedValueOnce(new Error('storage unavailable'));
  const screen = await render(<App />);
  await finishOnboardingBySkipping(screen);

  await fireEvent.press(
    screen.getByRole('button', {name: 'Save Construction Worker'}),
  );
  await act(async () => {
    jest.advanceTimersByTime(250);
    await Promise.resolve();
  });

  expect(
    screen.getByText("That change couldn't be saved. Please try again."),
  ).toBeTruthy();
  expect(screen.queryByText('Construction Worker saved')).toBeNull();
  setItem.mockRestore();
});
```

If the initial stored-ID load consumes the mocked `setItem` in the local test environment, it is not the write target because loading calls `getItem`; keep the spy scoped exactly as shown.

- [ ] **Step 2: Run the app tests and verify failure**

Run:

```bash
npm test -- --runInBand __tests__/App.test.tsx
```

Expected: FAIL because no action feedback state or rendered ActionToast exists.

- [ ] **Step 3: Add timer-safe feedback state**

Import `ActionToast`, `ActionFeedback`, and add these root members in `src/App.tsx`:

```ts
const [actionFeedback, setActionFeedback] = useState<ActionFeedback>();
const feedbackSequence = useRef(0);

const showActionFeedback = useCallback(
  (kind: ActionFeedback['kind'], job: Apprenticeship) => {
    feedbackSequence.current += 1;
    setActionFeedback({
      id: feedbackSequence.current,
      kind,
      message: `${job.title} ${kind}`,
    });
  },
  [],
);

useEffect(() => {
  if (!actionFeedback) {
    return;
  }

  const feedbackId = actionFeedback.id;
  const timer = setTimeout(() => {
    setActionFeedback(current =>
      current?.id === feedbackId ? undefined : current,
    );
  }, 2500);

  return () => clearTimeout(timer);
}, [actionFeedback]);
```

- [ ] **Step 4: Make saved-ID writes report success**

Change `updateSavedIds` to return `Promise<boolean>` and await persistence:

```ts
const updateSavedIds = useCallback(async (nextIds: string[]) => {
  const next = sanitizeKnownIds(nextIds);
  const previous = savedIdsRef.current;

  if (
    next.length === previous.length &&
    next.every((id, index) => id === previous[index])
  ) {
    return false;
  }

  savedIdsRef.current = next;
  setSavedIds(next);
  setStorageError(undefined);

  try {
    await saveSavedJobIds(next);
    return true;
  } catch {
    if (savedIdsRef.current === next) {
      savedIdsRef.current = previous;
      setSavedIds(previous);
      setStorageError("That change couldn't be saved. Please try again.");
    }
    return false;
  }
}, []);
```

Keep `requestClearSaved` fire-and-forget because the clear confirmation is out of scope for a success toast:

```ts
onPress: () => {
  void updateSavedIds([]);
},
```

- [ ] **Step 5: Trigger feedback from save and remove**

Replace the save and remove callbacks with:

```ts
const saveJob = useCallback(
  async (job: Apprenticeship) => {
    if (savedIdsRef.current.includes(job.id)) {
      return false;
    }
    const saved = await updateSavedIds([...savedIdsRef.current, job.id]);
    if (saved) {
      showActionFeedback('saved', job);
    }
    return saved;
  },
  [showActionFeedback, updateSavedIds],
);

const removeJob = useCallback(
  async (job: Apprenticeship) => {
    if (!savedIdsRef.current.includes(job.id)) {
      return false;
    }
    const removed = await updateSavedIds(
      savedIdsRef.current.filter(id => id !== job.id),
    );
    if (removed) {
      showActionFeedback('removed', job);
    }
    return removed;
  },
  [showActionFeedback, updateSavedIds],
);
```

In `toggleSaved` and `handleSwipe`, explicitly ignore the returned promises with `void`:

```ts
const toggleSaved = useCallback(
  (job: Apprenticeship) => {
    if (savedIdsRef.current.includes(job.id)) {
      void removeJob(job);
    } else {
      void saveJob(job);
    }
  },
  [removeJob, saveJob],
);

const handleSwipe = useCallback(
  (job: Apprenticeship, direction: SwipeDirection) => {
    if (direction === 'right') {
      void saveJob(job);
    }
  },
  [saveJob],
);
```

Wrap Saved Jobs' callback so its void prop does not receive a promise:

```tsx
onRemoveJob={job => {
  void removeJob(job);
}}
```

- [ ] **Step 6: Render feedback without hiding storage errors**

Render this after `activeScreen` and before the error banner:

```tsx
{actionFeedback && !storageError ? (
  <ActionToast feedback={actionFeedback} />
) : null}
```

Whenever a storage error is set, also clear any stale success state with `setActionFeedback(undefined)` in the write-failure branch.

- [ ] **Step 7: Run feedback, app, storage, type, and lint checks**

Run:

```bash
npm test -- --runInBand __tests__/ActionToast.test.tsx __tests__/App.test.tsx __tests__/savedJobsStorage.test.ts
npm run typecheck
npm run lint
```

Expected: all commands PASS with no React act warnings.

- [ ] **Step 8: Commit persistence-aware feedback**

```bash
git add src/App.tsx __tests__/App.test.tsx
git commit -m "feat: confirm saved job actions"
```

---

### Task 7: Document and Verify the Complete Expansion

**Files:**
- Modify: `README.md`
- Verify: all source and test files from Tasks 1–6

**Interfaces:**
- Consumes: the complete app expansion.
- Produces: accurate user-facing project documentation, a clean tested branch, and phone-sized visual QA evidence.

- [ ] **Step 1: Update README counts, flow, and file map**

Make these exact documentation changes:

- Change “three onboarding questions” to “eight work-preference questions.”
- State that the local catalog contains ten complete apprenticeship profiles.
- Add Profile to the Current flow and menu description.
- State that the profile is read-only and hardcoded, with live saved-job and answered-question counts.
- Mention save/remove confirmation feedback.
- Add `src/data/profile.ts`, `src/components/ProfileScreen.tsx`, and `src/components/ui/ActionToast.tsx` to the project layout.
- Preserve the existing prototype boundaries for English-only content, hardcoded match scores, local jobs, device-local Saved Jobs, and plain-text sharing.

- [ ] **Step 2: Run the complete automated verification gate**

Run:

```bash
npm test -- --runInBand
npm run typecheck
npm run lint
npx expo config --type public
git diff --check
```

Expected: 100% of test suites pass; TypeScript, ESLint, Expo config, and diff checks exit 0.

- [ ] **Step 3: Start the Expo Web visual-QA preview**

Run in a background terminal:

```bash
npx expo start --web --port 8081
```

Expected: Metro reports `Waiting on http://localhost:8081` and completes a Web bundle.

- [ ] **Step 4: Verify the 390×844 core workflow in the in-app Browser**

Use the Browser plugin first and set an explicit 390×844 viewport. Verify this exact path:

1. Fresh reload displays `1 of 8` and the original first question.
2. Advance through all eight questions, selecting at least the first answer and skipping the others.
3. Discover renders the existing approved card anatomy and now cycles through ten jobs.
4. Save Construction Worker; confirm `Construction Worker saved` appears and later dismisses.
5. Open the menu; confirm Profile appears between Saved Jobs and Retake Questionnaire.
6. Open Profile; confirm Alex Morgan, Berlin, the goal, `1` Saved Jobs, and `1 of 8` Questions Answered.
7. Return to Saved Jobs, open Construction Worker, remove it, and confirm `Construction Worker removed`.
8. Reopen Profile and confirm Saved Jobs updates to `0` while Questions Answered remains `1 of 8`.
9. Inspect browser logs after the complete flow; allow React DevTools informational output but require zero warnings, errors, or framework overlays.

- [ ] **Step 5: Verify the short 375×667 phone viewport**

Reset to onboarding and set 375×667. Verify:

- Eight progress segments remain visible and do not overflow.
- Four-option questions remain scrollable with reachable Continue and Skip controls.
- Profile identity, live overview, and first content section have no clipped primary content.
- ActionToast appears above the bottom edge and does not block primary controls.

- [ ] **Step 6: Perform the fidelity comparison**

Capture the latest 390×844 implementation screenshots for Onboarding, Discover, Profile, and Saved Jobs. Use `view_image` on the accepted concept at:

```text
C:\Users\Matus\.codex\generated_images\019fcf66-7f37-73c1-a717-57f3d148c370\exec-854a7a6c-42ff-4312-9e94-5024e302a3aa.png
```

and on the latest screenshots in the same QA pass. Record at least these comparison points:

1. True-white canvas and restrained blue accent remain unchanged.
2. Discover image-to-information ratio, card radius, match block, tags, and thumb/bookmark controls match the accepted concept.
3. Onboarding prompt hierarchy, progress treatment, answer rows, and bottom actions remain unchanged apart from eight segments.
4. Profile uses the same typography, section surfaces, chips, header, safe-area spacing, and container density as Details and Saved Jobs.
5. Menu geometry and item typography remain unchanged with only the approved Profile row added.
6. Saved and removed feedback uses existing app geometry without covering navigation or changing the first viewport.

Run an above-the-fold copy diff. The only approved additions are the five new question prompts and answers, four new job records, Profile content, the Profile menu label, and save/remove confirmation messages. Fix any other visible copy drift.

- [ ] **Step 7: Fix any QA mismatch and rerun affected checks**

For each mismatch, add a focused regression test when behavior is involved, make the smallest code or style correction, reload the Browser page, and repeat the relevant viewport and console checks. Do not accept clipped content, browser warnings, mismatched icon metaphors, a changed card hierarchy, or new navigation chrome.

- [ ] **Step 8: Commit documentation and verified refinements**

```bash
git add README.md
git commit -m "docs: document expanded app content"
```

If QA required source or test fixes, stage those exact files in a separate preceding commit whose message describes the correction; do not hide source changes inside the documentation commit.

- [ ] **Step 9: Run the final clean-tree gate**

Run:

```bash
npm test -- --runInBand
npm run typecheck
npm run lint
git diff --check
git status --short
```

Expected: all verification commands exit 0 and `git status --short` prints nothing.

---

## Completion Criteria

- Onboarding contains eight ordered work-preference questions and still starts on every launch.
- The local catalog contains ten unique complete apprenticeship profiles.
- Profile is reachable from the hamburger menu and shows the exact approved hardcoded details plus live saved and answered counts.
- Successful saves and removals show one accessible message for 2.5 seconds only after persistence succeeds.
- Storage failure rolls back state, shows the existing error, and never shows false success feedback.
- Existing discovery, details, saved portfolio, sorting, sharing, retake, clear, and persistence behaviors continue passing.
- Browser QA passes at 390×844 and 375×667 with zero warnings or errors.
- The implementation is visually faithful to the accepted concept and introduces no unapproved redesign.
- README is accurate and the Git worktree is clean.
