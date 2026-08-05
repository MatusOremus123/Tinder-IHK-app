import AsyncStorage from '@react-native-async-storage/async-storage';
import {act, fireEvent, render} from '@testing-library/react-native';
import App from '../src/App';

jest.mock('expo-image', () => ({Image: 'Image'}));

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function finishOnboardingBySkipping(
  screen: Awaited<ReturnType<typeof render>>,
) {
  for (let step = 0; step < 8; step += 1) {
    await fireEvent.press(
      screen.getByRole('button', {name: 'Skip question'}),
    );
  }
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

  expect(screen.getByText('1 of 8')).toBeTruthy();
  expect(await AsyncStorage.getItem('@tinder-ihk/saved-jobs')).toBe(
    JSON.stringify({version: 1, ids: ['construction']}),
  );
});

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
    await Promise.resolve();
  });

  expect(screen.queryByText('Construction Worker saved')).toBeNull();
  expect(screen.getByText('Construction Worker removed')).toBeTruthy();
});

test('shows storage failure without a false success message', async () => {
  jest.useFakeTimers();
  jest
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
    await Promise.resolve();
  });

  expect(
    screen.getByText("That change couldn't be saved. Please try again."),
  ).toBeTruthy();
  expect(screen.queryByText('Construction Worker saved')).toBeNull();
});
