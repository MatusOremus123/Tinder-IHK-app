import {APPRENTICESHIPS} from '../src/data/apprenticeships';
import {ONBOARDING_QUESTIONS} from '../src/data/onboarding';
import {PROFILE} from '../src/data/profile';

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
  expect(new Set(ONBOARDING_QUESTIONS.map(question => question.id)).size).toBe(
    8,
  );
  expect(
    ONBOARDING_QUESTIONS.every(question => question.options.length >= 2),
  ).toBe(true);
});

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
