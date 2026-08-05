import AsyncStorage from '@react-native-async-storage/async-storage';
import {act, fireEvent, render} from '@testing-library/react-native';
import App from '../src/App';

jest.mock('expo-image', () => ({Image: 'Image'}));

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

async function finishOnboardingBySkipping(
  screen: Awaited<ReturnType<typeof render>>,
) {
  await fireEvent.press(
    screen.getByRole('button', {name: 'Skip question'}),
  );
  await fireEvent.press(
    screen.getByRole('button', {name: 'Skip question'}),
  );
  await fireEvent.press(
    screen.getByRole('button', {name: 'Skip question'}),
  );
}

test('shows onboarding on every mount even when saved jobs exist', async () => {
  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 1, ids: ['construction']}),
  );

  const first = await render(<App />);
  expect(
    first.getByText('How do you feel about getting dirty while you work?'),
  ).toBeTruthy();
  await first.unmount();

  const second = await render(<App />);
  expect(
    second.getByText('How do you feel about getting dirty while you work?'),
  ).toBeTruthy();
  await second.unmount();
});

test('completes onboarding, saves a job, and opens Saved Jobs', async () => {
  jest.useFakeTimers();
  const screen = await render(<App />);
  await finishOnboardingBySkipping(screen);

  expect(screen.getByText('Discover your fit')).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', {name: 'Save Construction Worker'}),
  );
  await act(async () => {
    jest.runAllTimers();
    await Promise.resolve();
  });

  await fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  await fireEvent.press(
    screen.getByRole('button', {name: 'Saved Jobs (1)'}),
  );

  expect(screen.getByText('Your picks')).toBeTruthy();
  expect(
    screen.getByRole('button', {name: 'Open Construction Worker details'}),
  ).toBeTruthy();
  expect(await AsyncStorage.getItem('@tinder-ihk/saved-jobs')).toBe(
    JSON.stringify({version: 1, ids: ['construction']}),
  );
});

test('opens job details and retakes onboarding without clearing saved jobs', async () => {
  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 1, ids: ['construction']}),
  );
  const screen = await render(<App />);
  await finishOnboardingBySkipping(screen);

  await fireEvent.press(
    screen.getByRole('button', {
      name: 'View Construction Worker details',
    }),
  );
  expect(screen.getByText('Salary progression')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  await fireEvent.press(
    screen.getByRole('button', {name: 'Retake Questionnaire'}),
  );

  expect(screen.getByText('1 of 3')).toBeTruthy();
  expect(await AsyncStorage.getItem('@tinder-ihk/saved-jobs')).toBe(
    JSON.stringify({version: 1, ids: ['construction']}),
  );
});
